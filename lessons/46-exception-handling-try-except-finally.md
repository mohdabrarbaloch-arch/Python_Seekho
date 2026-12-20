# 46. Exception Handling: try, except, finally

*Program crash hone se bachana aur errors handle karna*

**Tier:** Tier 7:  Advanced, OOP & Files

Agar user ghalat input de de ya file na mile, to program crash ho jata hai. try-except se hum errors ko ba-waqar tareeqe se sambhalte hain.

## try aur except

try ke andar khatarnaak code rakhein. Agar error aaye to except block chalega aur program crash NAHI hoga.

> Specific Exceptions: except ValueError:, except ZeroDivisionError:, except FileNotFoundError:.

## else aur finally

else tab chalta hai jab koi error na aaye. finally hamesha chalta hai (chahe error aaye ya na aaye) — cleanup ke liye.

> Safe Loop: User se tab tak input maangte rahein jab tak wo sahi number na de!

### Example: try-except Example

```python
try:
    num = int("abc")
except ValueError:
    print("Ghalti: Number likhein, alphabets nahi!")
```

## Practice

1. 

## Quiz

**Q1. **

- Program crash ho jata hai
- Control foran except block par chala jata hai
- Computer restart hota hai
- Loop shuru ho jata hai

**Q2. **

- Sirf jab error aaye
- Sirf jab error na aaye
- Hamesha, chahe error aaye ya na aaye
- Kahi nahi

**Q3. **

- ValueError
- ZeroDivisionError
- NullError
- MathError
