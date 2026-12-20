# 47. Generators & Decorators

*yield se memory bachana aur @decorator se functions expand karna*

**Tier:** Tier 7:  Advanced, OOP & Files

Advanced Python ke do sabse taqatwar concepts: Generators (jo bari lists ki bajaye on-the-fly values generate karte hain) aur Decorators (jo functions ka behavior change kiye bina naye features add karte hain).

## Generators & yield

return ek hi baar sab data deta hai. yield ek ek karke value deta hai aur state yaad rakhta hai. Memory 99% bach jati hai!

> Big Data: Crores of records process karne ke liye hamesha generators use hote hain.

## @decorator Pattern

Decorator ek aisa function hai jo doosre function ko wrap karta hai (logging, timing, authentication ke liye).

> Modern AI/Web: FastAPI routes (@app.get) aur Flask sab decorators par chalte hain!

### Example: Generator & Decorator

```python
def count_up(n):
    i = 1
    while i <= n:
        yield i
        i += 1
for x in count_up(3):
    print("Step:", x)
```

## Practice

1. 

## Quiz

**Q1. **

- give
- yield
- produce
- generate

**Q2. **

- Ye memory mein poori list save nahi karta, on-demand value deta hai
- Ye CPU band kar deta hai
- Ye string banata hai
- Ye file delete karta hai

**Q3. **

- #
- @
- $
- &
