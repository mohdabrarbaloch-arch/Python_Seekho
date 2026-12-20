# 42. Classes: Inheritance & super()

*Parent aur Child Classes — Code Reuse ka Badshah*

**Tier:** Tier 7:  Advanced, OOP & Files

Inheritance se ek nayi child class kisi purani parent class ke tamam attributes aur methods virasat (inherit) mein hasil kar leti hai.

## Parent & Child Syntax

class Developer(Employee): — Developer child hai aur Employee parent hai.

> super(): super().__init__(...) se parent class ka constructor call hota hai.

## Method Overriding

Child class parent ke method ko apne mutabiq naye tareeqe se re-define (override) kar sakti hai.

> DRY at scale: Hazaron lines ka duplicate code likhne se bachat ho jaati hai.

### Example: Inheritance Example

```python
class Person:
    def __init__(self, name):
        self.name = name

class Student(Person):
    def __init__(self, name, roll):
        super().__init__(name)
        self.roll = roll

s = Student("Abrar", 101)
print(s.name, s.roll)
```

## Practice

1. 

## Quiz

**Q1. **

- parent().__init__()
- super().__init__()
- base().__init__()
- this().__init__()

**Q2. **

- Method Overloading
- Method Overriding
- Method Hiding
- Method Deletion

**Q3. **

- Parent class
- Child (Subclass)
- Module
- Function
