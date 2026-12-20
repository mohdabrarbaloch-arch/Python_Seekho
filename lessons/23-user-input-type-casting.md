# 23. User Input & Type Casting

*input(), int(), float() se interactive programs*

**Tier:** Tier 4:  Loops & Interaction

input() function user se keyboard ke zariye data lene ke liye use hota hai. Lekin yaad rahe: input() hamesha String return karta hai!

## input() Syntax

name = input("Apna naam likho: ") screen pe prompt dikhayega aur user ke enter dabane tak rukega.

> Crucial Fact: Agar user '25' enter kare, to wo string "25" hogi, number 25 nahi!

## Type Casting

Numbers par math karne ke liye string ko int() ya float() mein convert (cast) karna lazmi hai: age = int(input("Age: ")).

> Rule: int() integer ke liye aur float() decimal number ke liye hota hai.

### Example: Input & Casting

```python
birth_str = "2002"
birth_year = int(birth_str)
current_year = 2026
print(f"Age: {current_year - birth_year} saal")
```

## Practice

1. 

## Quiz

**Q1. **

- Integer
- Float
- String
- Boolean

**Q2. **

- to_int('45')
- int('45')
- integer('45')
- num('45')

**Q3. **

- Number 3.5
- String '3.5'
- Integer 3
- Error
