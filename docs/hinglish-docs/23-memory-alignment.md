# 23. Memory alignment

**🌐 Language:** [English](../english-docs/23-memory-alignment.md) | **Hinglish** · Part 4: Advanced

TwinCAT 3 me **8-byte alignment** hai, matlab C jaisi padding hoti hai:

```iecst
TYPE ST_Bad :
STRUCT
    nSmall1 : SINT;                 // 1 byte + 7 padding
    fValue  : LREAL;                // 8 bytes
    nSmall2 : SINT;                 // 1 byte + 7 padding
END_STRUCT                          // total 24 bytes
END_TYPE
```

```iecst
TYPE ST_Good :
STRUCT
    fValue  : LREAL;                // 8 bytes
    nSmall1 : SINT;                 // 1 byte
    nSmall2 : SINT;                 // 1 byte + 6 padding
END_STRUCT                          // total 16 bytes
END_TYPE
```

**Rule:** bade types pehle, chhote baad me.

Jab data bahar bhejna ho (TCP, serial, ADS se C/C++/Python), to dono side ka layout same hona chahiye:

```iecst
{attribute 'pack_mode' := '1'}      // C: #pragma pack(1)
TYPE ST_Telegram :
STRUCT
    nHeader : BYTE;
    nId     : UINT;
    fValue  : REAL;
END_STRUCT                          // exactly 7 bytes
END_TYPE
```

## Quiz

Khud ko test karo: [is chapter ke 30 sawaal](https://araham7.github.io/twincat3-structured-text-guide/#hi/23-memory-alignment/~quiz). Turant dikhta hai ki jawab sahi hai ya nahi, aur kyun.

---

[← 22. FB_init, FB_exit aur Online Change](22-fb-init-and-online-change.md) | [Saare chapters](README.md) | [24. Persistent data →](24-persistent-data.md)
