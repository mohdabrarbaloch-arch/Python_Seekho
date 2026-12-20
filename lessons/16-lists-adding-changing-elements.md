# 16. Lists: Adding & Changing Elements

*append(), insert() aur Index Assignment*

**Tier:** Tier 3:  Sequences & Collections

List ke andar naye elements daalna aur mojooda elements ko tabdeel karna bohot asan hai.

## append() Method

list.append(item) hamesha list ke bilkul aakhir mein naya element add karta hai.

> insert(index, item): Agar kisi makhsoos jagah par element daalna ho to insert() use karein.

## Value Update Karna

cities[1] = "Rawalpindi" likhne se index 1 wala element tabdeel ho jata hai.

> List Concatenation: list1 + list2 se do lists aapas mein jud jaati hain.

### Example: append & insert

```python
fruits = ["Aam", "Kela"]
fruits.append("Seb")
fruits.insert(1, "Anaar")
print(fruits)
```

## Practice

1. 

## Quiz

**Q1. **

- list.add()
- list.append()
- list.push()
- list.insert()

**Q2. **

- Index 0 wale ko replace karega
- Index 0 par naya element daal kar baaqi aage shift karega
- Error dega
- Aakhir mein add karega

**Q3. **

- [99, 1, 2]
- [99, 2]
- [1, 2, 99]
- Error
