# 17. Lists: Slicing

*list[start:end:step] — Tukray alag karna*

**Tier:** Tier 3:  Sequences & Collections

Slicing se hum kisi bhi list ka ek makhsoos hissa nikal kar nayi list bana sakte hain. Original list change nahi hoti.

## list[start: end]

Start index shamil hota hai, jabke end index shamil NAHI hota (up to end-1). E.g. nums[1:4] index 1, 2, 3 dega.

> Shortcuts: list[:3] = pehle 3 items. list[2:] = index 2 se aakhir tak. list[:] = poori copy.

## Step Parameter

list[::2] har doosra element uthata hai. list[::-1] poori list ko ulat (reverse) kar deta hai!

> Pro Tip: Python mein kisi bhi string ya list ko ulatne ka sabse tez tareeqa [::-1] hai!

### Example: Slicing Examples

```python
nums = [10, 20, 30, 40, 50, 60]
print(nums[1:4])
print(nums[:3])
print(nums[::-1])
```

## Practice

1. 

## Quiz

**Q1. **

- [2, 3, 4, 5]
- [2, 3, 4]
- [1, 2, 3, 4]
- [3, 4, 5]

**Q2. **

- [::-1]
- [-1:0]
- [reverse]
- [:0:-1]

**Q3. **

- Haan
- Nahi, ye ek nayi shallow copy list banati hai
- Sirf numbers ke liye
- Depends on size
