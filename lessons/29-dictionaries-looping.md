# 29. Dictionaries: Looping

*.keys(),.values() aur.items() ke sath loops*

**Tier:** Tier 5:  Dictionaries & Data

Dictionary ke saare data par loop chalane ke teen behtareen methods hain: keys(), values(), aur items().

## items() — Dono Ek Sath

for k, v in my_dict.items(): se har iteration par key (k) aur value (v) dono milti hain.

> Direct Loop: for k in my_dict: by default sirf keys par loop chalta hai.

## .keys() aur.values()

.keys() sirf tamam keys ki list deta hai, jabke.values() sirf tamam values deta hai.

> Real Use: Report generate karne ke liye.items() sabse zyada use hota hai.

### Example: Looping through Dictionary

```python
scores = {"Math": 90, "Physics": 85, "Python": 98}
for subject, marks in scores.items():
    print(f"{subject}: {marks}")
```

## Practice

1. 

## Quiz

**Q1. **

- .pairs()
- .items()
- .all()
- .both()

**Q2. **

- Values
- Keys
- Tuples
- Indexes

**Q3. **

- Sirf keys
- Sirf dictionary ki tamam values
- Error
- Keys aur values dono
