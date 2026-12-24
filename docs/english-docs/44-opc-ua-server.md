# 44. OPC UA: connecting HMI and SCADA

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/44-opc-ua-server.md) · Part 7: Testing, Alarms and Communication

**On this page:**

- [What you need](#what-you-need)
- [Step 1: choose the variables](#step-1-choose-the-variables)
- [Step 2: a clean interface](#step-2-a-clean-interface)
- [Step 3: connect a client](#step-3-connect-a-client)
- [A client in Python](#a-client-in-python)
- [Methods: a PLC function the client can call](#methods-a-plc-function-the-client-can-call)
- [Safety and security](#safety-and-security)
- [Common mistakes](#common-mistakes)
- [Quiz](#quiz)

---

Sooner or later other programs want the data of your PLC: a SCADA system in the control room, an HMI of another maker, a database, a Python script for analysis. **OPC UA** is the open standard for this. Every SCADA system and every larger HMI speaks it, on Windows and Linux. In TwinCAT 3 the server is the function **TF6100 TwinCAT 3 OPC UA**.

| | ADS | OPC UA |
|---|---|---|
| From | Beckhoff | Open standard (IEC 62541) |
| Clients | TwinCAT, Beckhoff libraries for C#, C++, Python | Nearly every SCADA, HMI, MES and many languages |
| Security | Routes between systems | Certificates, encryption, user login |
| Data | Variables by name | Variables, structures, methods, alarms, history |
| Port | 48898 | 4840 (normal) |

## What you need

| Part | Where |
|---|---|
| License **TF6100** | In the license dialog of TwinCAT XAE; a 7-day trial license works for tests |
| The OPC UA server | Installed on the controller (setup from Beckhoff) |
| First set-up of the server | With the **TwinCAT OPC UA Configurator**: create a user account that clients log in with |
| Symbol file | In the PLC project properties, the automatic download of the **TMC file** must be on |

## Step 1: choose the variables

The server normally works in **filtered mode**: a client only sees what you have marked. Mark a variable with an attribute in the line above it:

```iecst
PROGRAM MAIN
VAR
    {attribute 'OPC.UA.DA' := '1'}
    nMyCounter : INT;
END_VAR
// ---------- Implementation ----------
nMyCounter := nMyCounter + 1;
```

| Attribute | Values | Meaning |
|---|---|---|
| `'OPC.UA.DA'` | `'0'`, `'1'`, `'2'` | 0 = hidden, 1 = published, 2 = published, but the members of a structure are not separate nodes |
| `'OPC.UA.DA.Access'` | `'1'`, `'2'`, `'3'` | 1 = read only, 2 = write only, 3 = read and write (normal) |
| `'OPC.UA.DA.Alias'` | text | Another name for the node |
| `'OPC.UA.DA.Description'` | text | A description that clients show |
| `'OPC.UA.DA.StructuredType'` | `'0'`, `'1'` | 1 = the structure is also offered as one OPC UA data type |

Every attribute takes key and value in quotes: `{attribute 'OPC.UA.DA.Access' := '1'}`.

## Step 2: a clean interface

Do not publish half the project. Make one GVL as the interface: what the PLC reports, and what the HMI may command.

```iecst
TYPE ST_HmiStatus :
STRUCT
    nState  : INT;                  // the state of the machine
    fSpeed  : LREAL;                // actual speed in mm/s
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
    fSpeedSet : LREAL;              // setpoint in mm/s
END_STRUCT
END_TYPE
```

```iecst
// GVL_HMI: the only place a client may touch
{attribute 'qualified_only'}
VAR_GLOBAL
    {attribute 'OPC.UA.DA' := '1'}
    {attribute 'OPC.UA.DA.Access' := '1'}       // the client may only read
    stStatus  : ST_HmiStatus;
    {attribute 'OPC.UA.DA' := '1'}
    {attribute 'OPC.UA.DA.Access' := '3'}       // the client may write
    stCommand : ST_HmiCommand := (fSpeedSet := 1500.0);
END_VAR
```

The PLC must treat everything from outside as a request, not as an order: check limits, look at the state of the machine, and reset command bits itself, so that every click counts once.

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
// commands: react to the edge, then clear the bit (handshake)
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

// a setpoint from outside is always limited
fSpeed := SEL(bRunning, 0.0, LIMIT(0.0, GVL_HMI.stCommand.fSpeedSet, cMaxSpeed));
IF bRunning THEN
    nParts := nParts + 1;
END_IF

// status for the client
GVL_HMI.stStatus.nState := SEL(bRunning, 0, 1);
GVL_HMI.stStatus.fSpeed := fSpeed;
GVL_HMI.stStatus.nParts := nParts;
```

Run it, set `GVL_HMI.stCommand.bStart` to TRUE once and watch: the bit goes back to FALSE, the machine runs, and the speed is limited to 1000 although the setpoint is 1500.

## Step 3: connect a client

1. Activate the configuration and start the PLC.
2. Open a client, for example the free **UaExpert** or the **TwinCAT OPC UA Sample Client**.
3. Enter the endpoint `opc.tcp://<IP of the controller>:4840` and ask for the endpoints.
4. Choose a secure endpoint such as **SignAndEncrypt: Basic256Sha256**. Accept the certificate of the server, and on the server trust the certificate of the client.
5. Log in with the user from the Configurator.

The variables are found under **Objects > PLC1**, for example **Objects > PLC1 > GVL_HMI > stStatus > nParts**. The PLC's nodes have string NodeIds made from the symbol path, for example `ns=4;s=GVL_HMI.stStatus.nParts`. The namespace number (here 4) can differ: a good client finds it from the namespace URI of the PLC, not from a fixed number.

Instead of asking again and again, a client makes a **subscription**: the server sends a value only when it has changed. The sampling interval decides how often the server looks at it.

## A client in Python

With the open-source package `asyncua`:

```python
import asyncio
from asyncua import Client

async def main():
    client = Client("opc.tcp://192.168.1.10:4840")
    client.set_user("hmiuser")            # the user from the Configurator
    client.set_password("...")
    await client.set_security_string("Basic256Sha256,SignAndEncrypt,client_cert.der,client_key.pem")
    async with client:
        parts = client.get_node("ns=4;s=GVL_HMI.stStatus.nParts")
        print("parts:", await parts.read_value())
        start = client.get_node("ns=4;s=GVL_HMI.stCommand.bStart")
        await start.write_value(True)     # the PLC resets it

asyncio.run(main())
```

Write a password into a configuration file or ask for it, never into the source code.

## Methods: a PLC function the client can call

A method of an FB can be offered as an OPC UA method. The client calls it like a function with parameters and gets the result back:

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
    fbMathematics : FB_Mathematics;     // its method M_Sum has TcRpcEnable
END_VAR
```

The method runs inside the real-time task. Keep it short; a long method makes the task exceed its cycle. `VAR_IN_OUT` parameters are not allowed.

## Safety and security

> **Careful:** OPC UA is not a safety function. An emergency stop, a guard door or a light curtain must never depend on a value from OPC UA. Safety belongs in TwinSAFE or hard wiring.

- Use a secure endpoint (`SignAndEncrypt`). An endpoint without security is only for a test bench without a network.
- Give every client its own user and only the rights it needs.
- Publish only the interface GVL, not internal variables.
- A Download or an Online Change that changes the published symbols makes the server read them again. Clients may lose the connection for a moment and must connect again by themselves.

## Common mistakes

1. **Nothing appears in the client.** The TMC file was not downloaded, the attribute is missing, or the license is missing.
2. **The client writes into the logic.** An HMI writes directly into `MAIN.bRunning`. Then the PLC and the HMI fight over one variable. Write only into the command structure.
3. **Command bits that stay TRUE.** If the PLC does not reset `bStart`, the next click is not seen. Use edges and a handshake.
4. **No limits.** A SCADA operator types 15000 instead of 1500. Limit every setpoint in the PLC.
5. **Fixed namespace number.** `ns=4` works on one controller and not on another. Find it from the namespace URI.
6. **Too fast subscriptions.** 500 variables every 10 ms load the controller and the network. Most HMI values need 100 to 500 ms.
7. **Security switched off for good.** "Only for the first test" is usually still there years later.

## Quiz

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/44-opc-ua-server/~quiz). You see at once whether an answer is right, and why.

---

[← 43. Alarms and messages with the EventLogger](43-alarms-eventlogger.md) | [All chapters](README.md)
