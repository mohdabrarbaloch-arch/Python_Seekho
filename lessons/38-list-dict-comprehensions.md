# 38. List & Dict Comprehensions

*Modern Pythonic Single-Line Power*

**Tier:** Tier 6:  Functions & Modern Python

Comprehensions Python ki sabse khoobsurat aur tez features mein se ek hai. 4-5 lines ke for loops ko 1 concise line mein likhein!

## List Comprehension Syntax

[expression for item in iterable if condition]. E.g. [x**2 for x in nums if x > 0].

> Speed & Readability: Comprehensions standard loops se zyada tez (optimized C-level) execute hoti hain!

## Dict Comprehension

{key: value for item in iterable}. E.g. {name: len(name) for name in names}.

> Pro Tip: Har Python interview aur professional codebase mein comprehensions zaroor hoti hain.

### Example: Comprehensions in Action

```python
nums = [1, 2, 3, 4, 5, 6]
even_sq = [x**2 for x in nums if x % 2 == 0]
print("Even Squares:", even_sq)

cities = ["Karachi", "Lahore"]
city_len = {c: len(c) for c in cities}
print("City Lengths:", city_len)
```

## Practice

1. 

## Quiz

**Q1. **

- [0, 2, 4]
- [2, 4, 6]
- [0, 1, 2]
- [1, 2, 3]

**Q2. **

- Code concise, readable aur fast ho jata hai
- Ye error free hota hai
- Memory khatam kar deta hai
- Sirf strings par chalta hai

**Q3. **

- { } Curly brackets
- [ ] Square brackets
- ( ) Parentheses
- Angle
