# 35. Arbitrary Arguments: *args & **kwargs

*Gher-muta'ayyan (Variable) taadad ke arguments*

**Tier:** Tier 6:  Functions & Modern Python

Jab aapko pehle se na pata ho ke user kitne arguments bhejega, to *args (tuples) aur **kwargs (dictionaries) use karte hain.

## *args (Positional)

*args tamam extra positional arguments ko ek Tuple mein jama kar leta hai.

> Example: def sum_all(*numbers): return sum(numbers)

## **kwargs (Keyword)

**kwargs tamam extra keyword arguments ko ek Dictionary mein pack kar leta hai.

> Pro Secret: Django, Flask, PyTorch aur FastAPI mein *args aur **kwargs har jagah use hote hain!

### Example: *args & **kwargs

```python
def show_team(captain, *players, **staff):
    print(f"Captain: {captain}")
    print(f"Players: {players}")
    print(f"Staff: {staff}")

show_team("Babar", "Rizwan", "Shaheen", coach="Kirsten")
```

## Practice

1. 

## Quiz

**Q1. **

- List
- Tuple
- Dictionary
- Set

**Q2. **

- List
- Tuple
- Dictionary
- String

**Q3. **

- *args, positional, **kwargs
- positional, *args, default, **kwargs
- **kwargs, *args, positional
- Koi bhi
