# 26. Loop Control: Flags, Break & Continue

*Loops ko control karna aur darmiyan mein rokna*

**Tier:** Tier 4:  Loops & Interaction

Complex loops ko sambhalne ke liye Boolean Flags, break, aur continue statements use hoti hain.

## break Statement

break loop ko usi lamhe foran khatam kar ke loop se bahar nikal deta hai.

> continue Statement: continue mojooda iteration ko skip karke foran agli iteration par chala jata hai.

## Flag Pattern

is_active = True ek flag hai. while is_active: ke andar jab kaam mukammal ho to is_active = False kar diya jata hai.

> Clean code: Games aur interactive menus mein flag pattern standard hota hai.

### Example: break & continue

```python
for n in range(1, 8):
    if n == 2:
        continue # skip 2
    if n == 5:
        break    # stop at 5
    print("Num:", n)
```

## Practice

1. 

## Quiz

**Q1. **

- Poora program band karna
- Loop ko foran terminate karna
- Sirf agli line skip karna
- Error pakadna

**Q2. **

- Baqi code skip karke agli iteration shuru karna
- Loop rokna
- Output print karna
- Restart karna

**Q3. **

- Boolean (True / False)
- String
- Integer
- List
