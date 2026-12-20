# 43. Data Files: Reading & Writing Text

*with open() as f — Files mein data mehfooz karna*

**Tier:** Tier 7:  Advanced, OOP & Files

Program band hone ke baad variables ka data urr jata hai. Data ko hamesha ke liye hard disk par mehfooz karne ke liye hum File Handling use karte hain.

## File Modes: 'w', 'r', 'a'

'w' (write - purana data ura kar naya likhta hai), 'r' (read - file parta hai), 'a' (append - purana data bacha kar naya aage jorta hai).

> with open(...) as f: Ye context manager hai — ye file ka kaam khatam hone par file ko khud ba khud safely close kar deta hai!

### Example: File I/O

```python
# Write and read demo
with open("sample.txt", "w") as f:
    f.write("Python Seekho V.1!")

with open("sample.txt", "r") as f:
    print(f.read())
```

## Practice

1. 

## Quiz

**Q1. **

- File read karta hai
- Agar file pehle se ho to uska data overwrite kar deta hai
- Data append karta hai
- Error deta hai

**Q2. **

- 'w'
- 'r'
- 'a' (append)
- 'x'

**Q3. **

- File ko manually f.close() karne ki zaroorat nahi rehti, khud close ho jati hai
- Ye file delete kar deta hai
- Speed 100x hoti hai
- File encrypt karta hai
