# 34. Default Parameters

*Optional arguments with default values*

**Tier:** Tier 6:  Functions & Modern Python

Aap parameters ko default value de sakte hain. Agar caller koi argument na bheje, to default value khud ba khud use ho jaati hai.

## Syntax

def greet(name, msg="Khush-amdeed"): — msg optional ban gaya.

> Rule: Default parameters hamesha non-default parameters ke BAAD aane chahiye: def func(a, b=10):

### Example: Default Parameters

```python
def make_chai(sugar=1, milk="Regular"):
    print(f"Chai: {sugar} sugar, {milk} milk")

make_chai()
make_chai(2, "Skimmed")
```

## Practice

1. 

## Quiz

**Q1. **

- Argument pass karna optional ho jata hai
- Program crash karta hai
- Sirf strings chalti hain
- Function fast hota hai

**Q2. **

- def add(x, y=10):
- def add(x=10, y):
- def add(x, y):
- def add(x=5, y=10):

**Q3. **

- Nayi value default value ko override kar deti hai
- Error aata hai
- Dono add ho jati hain
- Default hi rehti hai
