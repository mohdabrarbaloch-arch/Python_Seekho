# 36. Return Values & First-Class Functions

*return statement aur functions as variables*

**Tier:** Tier 6:  Functions & Modern Python

print sirf screen par dikhata hai. Lekin return function se result wapas program ko deta hai taake use aage calculations mein use kiya ja sake.

## return kya karta hai

return result value caller ko de kar function ko usi lamhe foran khatam kar deta hai.

> First-Class: Python mein functions variables ki tarah hote hain — unhe doosre functions ko pass kiya ja sakta hai!

## Multiple Returns

Python mein return a, b se ek sath multiple values (as tuple) return ho sakti hain.

> Pro Tip: Agar return na likhein to function khamoshi se None return karta hai.

### Example: Return & Unpacking

```python
def min_max(nums):
    return min(nums), max(nums)

low, high = min_max([12, 45, 2, 89])
print(f"Low: {low}, High: {high}")
```

## Practice

1. 

## Quiz

**Q1. **

- Haan hamesha
- Nahi, return ke baad function foran terminate ho jata hai
- Sirf loops mein
- Error deta hai

**Q2. **

- 0
- False
- None
- Empty string

**Q3. **

- List
- Tuple
- Dictionary
- Error
