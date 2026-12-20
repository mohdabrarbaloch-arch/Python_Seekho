# 19. Lists: Popping Elements

*pop() — Delete bhi karo aur value hasil bhi karo*

**Tier:** Tier 3:  Sequences & Collections

del aur remove element ko ura dete hain. Lekin agar aapko wo element nikal kar kisi aur jagah istemal karna ho, to pop() use karein!

## pop() ka Jadoo

last_item = tasks.pop() list ke aakhir se element hata deta hai aur use variable mein save kar deta hai.

> Index ke sath: tasks.pop(0) shuru ka element nikaal kar return karta hai.

## List to List Transfer

completed.append(tasks.pop()) ek behtareen pattern hai jo tasks ko ek list se doosri list mein bhejta hai.

> Stack LIFO: pop() data structures mein Stack (Last-In First-Out) implement karne ke liye bunyad hai.

### Example: pop() in Action

```python
orders = ["Order #1", "Order #2"]
cur = orders.pop(0)
print("Serving:", cur)
print("Remaining:", orders)
```

## Practice

1. 

## Quiz

**Q1. **

- Pehla
- Aakhri
- Random
- Error deta hai

**Q2. **

- Koi farq nahi
- pop() removed value return karta hai jabke del nahi karta
- del tez hai
- pop() copy banata hai

**Q3. **

- None aayega
- IndexError aayega
- False aayega
- 0 aayega
