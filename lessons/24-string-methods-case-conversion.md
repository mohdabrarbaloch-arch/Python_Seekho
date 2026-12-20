# 24. String Methods & Case Conversion

*lower(), upper(), title(), strip(), replace()*

**Tier:** Tier 4:  Loops & Interaction

Strings ko saaf aur format karne ke liye Python mein bohot powerful built-in methods mojood hain.

## Case Methods

.lower() (chotay letters),.upper() (baday letters),.title() (Har Lafz Ka Pehla Letter Bara).

> Case-Insensitive Match: if user_input.lower() == "karachi": (user kuch bhi type kare, match hoga!).

## strip() & replace()

.strip() aage peeche ke faaltu spaces hatata hai..replace(old, new) kisi lafz ko doosre se tabdeel karta hai.

> .split(): string ko tod kar list bana deta hai: 'A B C'.split() -> ['A', 'B', 'C'].

### Example: String Methods

```python
raw = "   karachi city   "
print(raw.strip().title())
print("Hello World".replace("World", "Pakistan"))
```

## Practice

1. 

## Quiz

**Q1. **

- Python
- PYTHON
- python
- Error

**Q2. **

- trim()
- strip()
- clean()
- cut()

**Q3. **

- M ABRAR BALOCH
- M Abraz Baloch
- m abrar baloch
- M abrar baloch
