# 40. Classes & OOP: __init__

*Object-Oriented Programming ka Bunyadi Template*

**Tier:** Tier 7:  Advanced, OOP & Files

OOP real-world entities ko model karne ka tareeqa hai. Class ek sancha (blueprint/template) hai, aur Object/Instance us sanchay se bani hui asal cheez hai.

## Class Blueprint

class Student: — Capital letter se shuru hota hai. Isme attributes (properties) aur methods (actions) hote hain.

> __init__ Constructor: Jab bhi naya object banta hai, __init__ method khud ba khud run hota hai.

## self Parameter

self us makhsoos object ki taraf ishara karta hai jo banaya ja raha hai. self.name = name.

> Instantiation: s1 = Student("Jan", 20) naya object create karta hai.

### Example: Class & Constructor

```python
class Student:
    def __init__(self, name, roll):
        self.name = name
        self.roll = roll

s1 = Student("Abrar", 101)
print(f"{s1.name} has roll #{s1.roll}")
```

## Practice

1. 

## Quiz

**Q1. **

- __construct__
- __init__
- __start__
- __new__

**Q2. **

- Current instance ka reference dena
- Global variable banna
- Speed barhana
- Library import karna

**Q3. **

- Class blueprint hai, Object uska asal instance hai
- Dono ek hi hain
- Object blueprint hai, Class instance hai
- Class variable hai
