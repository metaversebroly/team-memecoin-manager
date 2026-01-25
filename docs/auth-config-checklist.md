# Checklist de Configuration Supabase Auth

Utilisez cette checklist pour configurer l'authentification dans Supabase Dashboard.

## ✅ Configuration Supabase Dashboard

### Étape 1 : Activer Email Provider
- [ ] Aller dans **Authentication** → **Providers**
- [ ] Trouver **Email** dans la liste
- [ ] Activer le toggle **Enable Email provider**
- [ ] Activer **Confirm email** (recommandé)
- [ ] Activer **Secure email change**
- [ ] Activer **Enable email confirmations**

### Étape 2 : Configurer les URLs de redirection
- [ ] Aller dans **Authentication** → **URL Configuration**
- [ ] Ajouter `http://localhost:3000/auth/callback` dans **Redirect URLs**
- [ ] Ajouter `http://localhost:3000` dans **Redirect URLs**
- [ ] (Optionnel) Ajouter les URLs de production pour plus tard

### Étape 3 : Vérifier les variables d'environnement
- [ ] Vérifier que `.env.local` contient :
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
- [ ] Les valeurs se trouvent dans **Project Settings** → **API**

### Étape 4 : Tester la configuration (optionnel)
- [ ] Essayer de créer un compte de test via Supabase Dashboard
- [ ] Vérifier la réception de l'email de confirmation
- [ ] Confirmer l'email via le lien reçu

## 📝 Notes

- **Rate limiting** : ~3 emails/heure en free tier (suffisant pour dev/test)
- **Email delivery** : Emails envoyés depuis `noreply@mail.app.supabase.io`
- **Documentation complète** : Voir `docs/auth-setup.md`

## ✅ Une fois terminé

Une fois cette checklist complétée, vous pouvez passer à la **Phase 11.2**.
