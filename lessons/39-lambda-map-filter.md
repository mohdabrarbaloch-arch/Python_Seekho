# 39. Lambda, Map & Filter

*Anonymous one-line functions aur Functional Tools*

**Tier:** Tier 6:  Functions & Modern Python

Bina naam wale chotay one-line functions ko lambda kehte hain. Ye data processing mein map() aur filter() ke sath bohot use hote hain.

## lambda arguments: expression

square = lambda x: x * x (def square(x): return x*x ka one-line badal).

> filter(func, list): Sirf un elements ko rakhta hai jahan function True return kare.

## map(func, list)

map() list ke har element par function apply karta hai. list(map(lambda x: x*2, nums)).

> Data Science: Pandas aur Data Science mein lambda functions har roz use hote hain!

### Example: Lambda, Map & Filter

```python
prices = [100, 250, 400, 50]
exp = list(filter(lambda p: p > 200, prices))
disc = list(map(lambda p: p * 0.9, prices))
print("Expensive:", exp)
print("Discounted:", disc)
```

## Practice

1. 

## Quiz

**Q1. **

- Anonymous (bina naam wala) one-line function
- Class ka method
- Error type
- Loop

**Q2. **

- Sirf un items ko select karta hai jahan func True return kare
- Sab items delete karta hai
- Sort karta hai
- Multiply karta hai

**Q3. **

- 1
- 2 (x aur y)
- 0
- Unlimited
