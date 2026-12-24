# 44. OPC UA: HMI aur SCADA jodna

**🌐 Language:** [English](../english-docs/44-opc-ua-server.md) | **Hinglish** · Part 7: Testing, Alarms aur Communication

**Is chapter me:**

- [Kya chahiye](#kya-chahiye)
- [Step 1: variables chunna](#step-1-variables-chunna)
- [Step 2: saaf interface](#step-2-saaf-interface)
- [Step 3: client jodna](#step-3-client-jodna)
- [Python me client](#python-me-client)
- [Methods: PLC function jo client call kar sake](#methods-plc-function-jo-client-call-kar-sake)
- [Safety aur security](#safety-aur-security)
- [Aam galtiyan](#aam-galtiyan)
- [Quiz](#quiz)

---

Der-sawer doosre programs tumhare PLC ka data maangte hain: control room ka SCADA system, kisi aur company ka HMI, database, analysis ke liye Python script. Iske liye open standard hai **OPC UA**. Har SCADA system aur har bada HMI ise bolta hai, Windows aur Linux dono par. TwinCAT 3 me server ka function hai **TF6100 TwinCAT 3 OPC UA**.

| | ADS | OPC UA |
|---|---|---|
| Kiska | Beckhoff | Open standard (IEC 62541) |
| Clients | TwinCAT, C#, C++, Python ki Beckhoff libraries | Lagbhag har SCADA, HMI, MES aur kai languages |
| Security | Systems ke beech routes | Certificates, encryption, user login |
| Data | Naam se variables | Variables, structures, methods, alarms, history |
| Port | 48898 | 4840 (normal) |

## Kya chahiye

| Hissa | Kahan |
|---|---|
| License **TF6100** | TwinCAT XAE ke license dialog me; tests ke liye 7 din ka trial license chalta hai |
| OPC UA server | Controller par install (Beckhoff ka setup) |
| Server ka pehla set-up | **TwinCAT OPC UA Configurator** se: ek user account banao jisse clients login karein |
| Symbol file | PLC project properties me **TMC file** ka automatic download on hona chahiye |

## Step 1: variables chunna

Server normally **filtered mode** me chalta hai: client sirf wahi dekhta hai jo tumne mark kiya. Variable ko uske upar wali line me attribute se mark karo:

```iecst
PROGRAM MAIN
VAR
    {attribute 'OPC.UA.DA' := '1'}
    nMyCounter : INT;
END_VAR
// ---------- Implementation ----------
nMyCounter := nMyCounter + 1;
```

| Attribute | Values | Matlab |
|---|---|---|
| `'OPC.UA.DA'` | `'0'`, `'1'`, `'2'` | 0 = chhupa, 1 = published, 2 = published, par structure ke members alag nodes nahi |
| `'OPC.UA.DA.Access'` | `'1'`, `'2'`, `'3'` | 1 = sirf read, 2 = sirf write, 3 = read aur write (normal) |
| `'OPC.UA.DA.Alias'` | text | Node ka doosra naam |
| `'OPC.UA.DA.Description'` | text | Description jo clients dikhate hain |
| `'OPC.UA.DA.StructuredType'` | `'0'`, `'1'` | 1 = structure ek OPC UA data type ke roop me bhi milti hai |

Har attribute me key aur value quotes me hote hain: `{attribute 'OPC.UA.DA.Access' := '1'}`.

## Step 2: saaf interface

Aadha project publish mat karo. Interface ke liye ek GVL banao: PLC kya report karta hai, aur HMI kya command de sakta hai.

```iecst
TYPE ST_HmiStatus :
STRUCT
    nState  : INT;                  // machine ka state
    fSpeed  : LREAL;                // actual speed mm/s me
    nParts  : UDINT;
    bAlarm  : BOOL;
END_STRUCT
END_TYPE
```

```iecst
TYPE ST_HmiCommand :
STRUCT
    bStart    : BOOL;
    bStop     : BOOL;
    bReset    : BOOL;
    fSpeedSet : LREAL;              // setpoint mm/s me
END_STRUCT
END_TYPE
```

```iecst
// GVL_HMI: sirf yahi jagah client chhu sakta hai
{attribute 'qualified_only'}
VAR_GLOBAL
    {attribute 'OPC.UA.DA' := '1'}
    {attribute 'OPC.UA.DA.Access' := '1'}       // client sirf padh sakta hai
    stStatus  : ST_HmiStatus;
    {attribute 'OPC.UA.DA' := '1'}
    {attribute 'OPC.UA.DA.Access' := '3'}       // client likh sakta hai
    stCommand : ST_HmiCommand := (fSpeedSet := 1500.0);
END_VAR
```

PLC bahar se aayi har cheez ko request samjhe, order nahi: limits check karo, machine ka state dekho, aur command bits khud reset karo, taaki har click ek hi baar gina jaye.

```iecst
PROGRAM P_HmiInterface
VAR
    fbStart    : R_TRIG;
    fbStop     : R_TRIG;
    bRunning   : BOOL;
    fSpeed     : LREAL;
    nParts     : UDINT;
END_VAR
VAR CONSTANT
    cMaxSpeed  : LREAL := 1000.0;
END_VAR
// ---------- Implementation ----------
// commands: edge par react karo, phir bit clear karo (handshake)
fbStart(CLK := GVL_HMI.stCommand.bStart);
fbStop(CLK := GVL_HMI.stCommand.bStop);
IF fbStart.Q AND NOT GVL_HMI.stStatus.bAlarm THEN
    bRunning := TRUE;
END_IF
IF fbStop.Q THEN
    bRunning := FALSE;
END_IF
GVL_HMI.stCommand.bStart := FALSE;
GVL_HMI.stCommand.bStop  := FALSE;

// bahar ka setpoint hamesha limit hota hai
fSpeed := SEL(bRunning, 0.0, LIMIT(0.0, GVL_HMI.stCommand.fSpeedSet, cMaxSpeed));
IF bRunning THEN
    nParts := nParts + 1;
END_IF

// client ke liye status
GVL_HMI.stStatus.nState := SEL(bRunning, 0, 1);
GVL_HMI.stStatus.fSpeed := fSpeed;
GVL_HMI.stStatus.nParts := nParts;
```

Chalao, `GVL_HMI.stCommand.bStart` ko ek baar TRUE karo aur dekho: bit wapas FALSE ho jata hai, machine chalti hai, aur setpoint 1500 hone par bhi speed 1000 par limit hoti hai.

## Step 3: client jodna

1. Configuration activate karo aur PLC start karo.
2. Ek client kholo, jaise free **UaExpert** ya **TwinCAT OPC UA Sample Client**.
3. Endpoint `opc.tcp://<controller ka IP>:4840` daalo aur endpoints maango.
4. Secure endpoint chuno jaise **SignAndEncrypt: Basic256Sha256**. Server ka certificate accept karo, aur server par client ke certificate ko trust karo.
5. Configurator wale user se login karo.

Variables **Objects > PLC1** ke neeche milte hain, jaise **Objects > PLC1 > GVL_HMI > stStatus > nParts**. PLC ke nodes ke string NodeIds symbol path se bante hain, jaise `ns=4;s=GVL_HMI.stStatus.nParts`. Namespace number (yahan 4) alag ho sakta hai: achha client use PLC ke namespace URI se dhoondhta hai, fixed number se nahi.

Baar-baar poochhne ki jagah client **subscription** banata hai: server value tabhi bhejta hai jab wo badli ho. Sampling interval tay karta hai ki server kitni baar dekhe.

## Python me client

Open-source package `asyncua` ke saath:

```python
import asyncio
from asyncua import Client

async def main():
    client = Client("opc.tcp://192.168.1.10:4840")
    client.set_user("hmiuser")            # Configurator wala user
    client.set_password("...")
    await client.set_security_string("Basic256Sha256,SignAndEncrypt,client_cert.der,client_key.pem")
    async with client:
        parts = client.get_node("ns=4;s=GVL_HMI.stStatus.nParts")
        print("parts:", await parts.read_value())
        start = client.get_node("ns=4;s=GVL_HMI.stCommand.bStart")
        await start.write_value(True)     # PLC ise reset karta hai

asyncio.run(main())
```

Password configuration file me likho ya poochho, source code me kabhi nahi.

## Methods: PLC function jo client call kar sake

FB ka method OPC UA method ke roop me diya ja sakta hai. Client use parameters ke saath function ki tarah call karta hai aur result wapas paata hai:

```iecst
{attribute 'TcRpcEnable' := '1'}
METHOD M_Sum : INT
VAR_INPUT
    a : INT;
    b : INT;
END_VAR
// ---------- Implementation ----------
M_Sum := a + b;
```

```iecst
PROGRAM MAIN
VAR
    {attribute 'OPC.UA.DA' := '1'}
    fbMathematics : FB_Mathematics;     // iske method M_Sum par TcRpcEnable hai
END_VAR
```

Method real-time task ke andar chalta hai. Use chhota rakho; lamba method task ka cycle exceed karwa deta hai. `VAR_IN_OUT` parameters allowed nahi hain.

## Safety aur security

> **Dhyan do:** OPC UA safety function nahi hai. Emergency stop, guard door ya light curtain kabhi OPC UA ki value par depend nahi karne chahiye. Safety TwinSAFE ya hard wiring me hoti hai.

- Secure endpoint (`SignAndEncrypt`) use karo. Bina security wala endpoint sirf bina network wali test bench ke liye hai.
- Har client ko apna user aur sirf zaroori rights do.
- Sirf interface GVL publish karo, andar ke variables nahi.
- Jo Download ya Online Change published symbols badalta hai, usse server unhe dobara padhta hai. Clients ka connection thodi der toot sakta hai aur unhe khud dobara connect karna chahiye.

## Aam galtiyan

1. **Client me kuch nahi dikhta.** TMC file download nahi hui, attribute missing hai, ya license missing hai.
2. **Client logic me likhta hai.** HMI seedhe `MAIN.bRunning` me likhta hai. Tab PLC aur HMI ek variable par ladte hain. Sirf command structure me likho.
3. **Command bits TRUE reh jate hain.** PLC `bStart` reset na kare to agla click dikhta hi nahi. Edges aur handshake use karo.
4. **Limits nahi.** SCADA operator 1500 ki jagah 15000 type karta hai. PLC me har setpoint limit karo.
5. **Fixed namespace number.** `ns=4` ek controller par chalta hai, doosre par nahi. Namespace URI se dhoondho.
6. **Bahut tez subscriptions.** Har 10 ms par 500 variables controller aur network par bojh daalte hain. Zyada tar HMI values ko 100 se 500 ms kaafi hai.
7. **Security hamesha ke liye band.** "Sirf pehle test ke liye" aam taur par saalon baad bhi wahi rehta hai.

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/44-opc-ua-server/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 43. EventLogger se alarms aur messages](43-alarms-eventlogger.md) | [Saare chapters](README.md)
