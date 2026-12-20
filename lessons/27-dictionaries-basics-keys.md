# 27. Dictionaries: Basics & Keys

*Key-Value Pairs mein data mehfooz karna { }*

**Tier:** Tier 5:  Dictionaries & Data

List mein hum index numbers (0, 1, 2) se data dhoondte hain. Lekin Dictionary mein hum naam (Key) se data dhoondte hain — jaise real phonebook!

## Curly Brackets { } aur Syntax

student = {"name": "Abrar", "age": 22, "city": "Karachi"}. Har pair mein key aur value colons (:) se jude hote hain.

> Keys Unique Hoti Hain: Ek dictionary mein do duplicate keys nahi ho sakti.

## Value Access Karna

student["name"] 'Abrar' wapas karega. get() method se missing keys par crash se bach sakte hain: student.get("roll", 0).

> Versatility: Keys strings ya numbers ho sakti hain; values koi bhi data type ho sakti hai.

### Example: Dictionary Creation

```python
dev = {"name": "Abraz Baloch", "role": "AI Engineer", "exp": 2}
print(dev["name"])
print(dev.get("role"))
```

## Practice

1. 

## Quiz

**Q1. **

- [ ] Square
- { } Curly
- ( ) Round
- Angle

**Q2. **

- Colon (:)
- Comma (,)
- Semicolon (;)
- Equal (=)

**Q3. **

- KeyError dega
- 'Default' return karega
- None dega
- Program crash karega
