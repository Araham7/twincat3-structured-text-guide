# 23. Memory alignment

**🌐 Language:** **English** | [Hinglish](../hinglish-docs/23-memory-alignment.md) · Part 4: Advanced

TwinCAT 3 uses **8-byte alignment**, which means there is padding, as in C:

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

**Rule:** put larger types first and smaller ones after them.

When data goes outside the PLC (TCP, serial, or ADS to C/C++/Python), the layout must be the same on both sides:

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

Test yourself: [30 questions about this chapter](https://araham7.github.io/twincat3-structured-text-guide/#en/23-memory-alignment/~quiz). You see at once whether an answer is right, and why.

---

[← 22. FB_init, FB_exit and Online Change](22-fb-init-and-online-change.md) | [All chapters](README.md) | [24. Persistent data →](24-persistent-data.md)
