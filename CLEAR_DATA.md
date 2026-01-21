# 🗑️ Comment effacer toutes les données

## **Méthode 1 : Via la Console du Navigateur (RAPIDE)**

1. Ouvre ton app dans le navigateur : http://localhost:3000
2. Appuie sur **F12** pour ouvrir DevTools
3. Va dans l'onglet **Console**
4. Colle ce code et appuie sur Entrée :

```javascript
localStorage.clear(); location.reload();
```

✅ **DONE!** Toutes les données sont effacées et la page recharge.

---

## **Méthode 2 : Via l'Onglet Application (MANUEL)**

1. Ouvre DevTools (**F12**)
2. Va dans l'onglet **Application** (ou **Storage** selon le navigateur)
3. Dans le menu de gauche :
   - Clique sur **Local Storage**
   - Clique sur **http://localhost:3000**
4. Clic droit sur **http://localhost:3000** → **Clear**
5. Rafraîchis la page (**F5**)

---

## **Méthode 3 : Hard Reset (SI LES 2 PREMIÈRES NE MARCHENT PAS)**

Si tu as des bugs persistants :

1. **Clear localStorage** (méthode 1 ou 2)
2. **Clear cache du navigateur** :
   - Chrome/Edge : **Ctrl + Shift + Delete**
   - Sélectionne "Cached images and files"
   - Clique "Clear data"
3. **Hard refresh** : **Ctrl + Shift + R**

---

## **Ce qui est effacé :**

- ✅ Team members
- ✅ Wallets
- ✅ Launches
- ✅ Setup state

**Rien côté serveur n'est touché** (l'app est 100% client-side).

---

## **Pour recommencer le setup :**

Après avoir effacé les données :
1. Recharge la page
2. Tu seras redirigé vers le **Setup** automatiquement
3. Recommence le flow : Team → Wallets → Dashboard

---

**RACCOURCI ULTRA-RAPIDE :**
```
F12 → Console → localStorage.clear(); location.reload();
```

Copie/colle et c'est fait ! 🚀
