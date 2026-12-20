# 37. Scope: Local vs Global Variables

*Variable ka daaira-e-ikhtiyar (Scope)*

**Tier:** Tier 6:  Functions & Modern Python

Har variable har jagah dastiyab nahi hota. Scope ye tay karta hai ke variable kahan banaya gaya hai aur kahan use ho sakta hai.

## Local Scope

Function ke andar banaya gaya variable sirf us function ke andar zinda rehta hai. Bahar access karne par NameError aayega.

> Global Scope: Function ke bahar banaya gaya variable poore program mein kahin bhi read kiya ja sakta hai.

## global Keyword

Agar function ke andar se bahar wale global variable ki value badalni ho to 'global var_name' likhna parta hai.

> Best Practice: Global variables kam se kam use karein, parameters aur return values use karein.

### Example: Local vs Global

```python
site = "Python Seekho"
def show():
    ver = "1.0"
    print(site, ver)
show()
print(site)
```

## Practice

1. 

## Quiz

**Q1. **

- Kyunke uska scope Local hota hai
- Python bug hai
- Wo automatically delete ho jata hai
- Dono A aur C

**Q2. **

- public
- global
- modify
- outer

**Q3. **

- Parameters aur Return values
- Comments
- Loops
- Hardcoding
