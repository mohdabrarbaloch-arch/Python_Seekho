# 41. Classes: Methods & Behavior

*Objects ke andar functions aur actions define karna*

**Tier:** Tier 7:  Advanced, OOP & Files

Class ke andar banaye gaye functions ko Methods kehte hain. Ye object ke data par amal karte hain aur uska behavior define karte hain.

## Instance Methods

def method_name(self,...): — pehla parameter hamesha self hota hai taake object apne data ko access aur modify kar sake.

> Calling: object.method_name() se call hota hai.

## Modifying Attributes

Methods ke zariye hum object ki internal values ko safely update karte hain (e.g. deposit, withdraw).

> Encapsulation: Data aur usko handle karne wale functions ek hi dabbe mein band hote hain.

### Example: Bank Account Methods

```python
class BankAccount:
    def __init__(self, balance):
        self.balance = balance
    def deposit(self, amt):
        self.balance += amt
        return self.balance

acc = BankAccount(1000)
print("New balance:", acc.deposit(500))
```

## Practice

1. 

## Quiz

**Q1. **

- this
- self
- cls
- me

**Q2. **

- Kyunke Python khud ba khud 'obj' ko self ke taur par pass kar deta hai
- Kyunke self optional hai
- Kyunke self null hota hai
- Error hota hai

**Q3. **

- Polymorphism
- Encapsulation
- Inheritance
- Abstraction
