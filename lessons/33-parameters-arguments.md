# 33. Parameters & Arguments

*Positional vs Keyword Arguments*

**Tier:** Tier 6:  Functions & Modern Python

Functions ko bahar se data bhejne ke liye parameters (definition mein) aur arguments (call mein) use hote hain.

## Positional Arguments

def greet(name, city): — call mein order bohot ahem hai: greet("Jan", "Karachi").

> Keyword Arguments: greet(city="Lahore", name="Sara") — naam ke sath order matter nahi karta!

### Example: Positional vs Keyword

```python
def student_card(name, roll):
    print(f"{name}: Roll {roll}")

student_card("Abrar", 101)
student_card(roll=102, name="Hamza")
```

## Practice

1. 

## Quiz

**Q1. **

- Parameters
- Arguments
- Variables
- Constants

**Q2. **

- Tarteeb (Order) bilkul match karna
- Alphabetical hona
- Sirf numbers hona
- Capital letters hona

**Q3. **

- Speed 10x ho jati hai
- Arguments ki tarteeb ki pabandi khatam ho jati hai
- Memory kam leti hai
- Return lazmi nahi hota
