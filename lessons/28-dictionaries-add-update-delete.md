# 28. Dictionaries: Add, Update & Delete

*dict[key] = val aur del dict[key]*

**Tier:** Tier 5:  Dictionaries & Data

Dictionary mutable hoti hai — aap naye key-value pairs add kar sakte hain, values badal sakte hain aur delete kar sakte hain.

## Add & Update

dict["new_key"] = "value" likhne se agar key mojood na ho to naya pair add ho jata hai, aur agar pehle se ho to value update ho jaati hai.

> del dict[key]: makhsoos key aur uski value ko khatam kar deta hai.

## pop() & clear()

dict.pop(key) value nikaal kar delete karta hai. dict.clear() poori dictionary ko khaali kar deta hai.

> Rule: del dict[key] mein square brackets aate hain.

### Example: Modify Dictionary

```python
car = {"brand": "Toyota", "year": 2020}
car["year"] = 2024       # Update
car["color"] = "White"   # Add
print(car)
```

## Practice

1. 

## Quiz

**Q1. **

- Error aayega
- Nayi value update ho jayegi
- Dono values rahengi
- Key delete ho jayegi

**Q2. **

- remove dict['key']
- del dict['key']
- delete(dict, 'key')
- dict.drop('key')

**Q3. **

- dict.reset()
- dict.clear()
- dict.empty()
- del dict[*]
