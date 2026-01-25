# Configuration Supabase Authentication

Ce guide explique comment configurer l'authentification Email/Password dans Supabase pour Team Memecoin Manager.

## Prérequis

- Compte Supabase créé
- Projet Supabase configuré
- Variables d'environnement configurées (`.env.local`)

## Étapes de configuration

### 1. Activer Authentication dans Supabase Dashboard

1. Connectez-vous à votre [Dashboard Supabase](https://app.supabase.com)
2. Sélectionnez votre projet
3. Allez dans **Authentication** dans le menu de gauche

### 2. Configurer Email Provider

1. Dans **Authentication** → **Providers**
2. Trouvez **Email** dans la liste des providers
3. Activez le toggle **Enable Email provider**
4. Configurez les options suivantes :

#### Options recommandées pour V1 :

- ✅ **Enable Email provider** : Activé
- ✅ **Confirm email** : Activé (recommandé pour la sécurité)
- ✅ **Secure email change** : Activé
- ✅ **Enable email confirmations** : Activé

#### Options avancées (optionnel pour V1) :

- **Email template customization** : Vous pouvez personnaliser les emails plus tard
- **Rate limiting** : Par défaut, ~3 emails/heure en free tier (suffisant pour dev/test)

### 3. Configurer les URLs de redirection

1. Dans **Authentication** → **URL Configuration**
2. Ajoutez les URLs suivantes dans **Redirect URLs** :

#### Pour le développement local :
```
http://localhost:3000/auth/callback
http://localhost:3000
```

#### Pour la production (à configurer plus tard) :
```
https://votre-domaine.com/auth/callback
https://votre-domaine.com
```

### 4. Configurer les Email Templates (optionnel)

Dans **Authentication** → **Email Templates**, vous pouvez personnaliser :

- **Confirm signup** : Email envoyé après inscription
- **Magic Link** : Email avec lien de connexion (si activé)
- **Change Email Address** : Email pour changer d'adresse email
- **Reset Password** : Email pour réinitialiser le mot de passe

Pour V1, les templates par défaut fonctionnent bien.

### 5. Vérifier les variables d'environnement

Assurez-vous que votre `.env.local` contient :

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Ces valeurs se trouvent dans **Project Settings** → **API** de votre projet Supabase.

## Test de la configuration

Une fois la configuration terminée, vous pouvez tester :

1. L'inscription d'un nouvel utilisateur (email + password)
2. La réception de l'email de confirmation
3. La confirmation de l'email via le lien
4. La connexion avec email/password

## Limitations du Free Tier

- **Rate limiting** : ~3 emails/heure par défaut
- **Email delivery** : Emails envoyés depuis `noreply@mail.app.supabase.io`
- **Custom domain** : Non disponible en free tier (disponible en Pro)

Pour la production avec plus de volume, vous pouvez :
- Passer au plan Pro Supabase
- Utiliser un service externe (SendGrid, Resend, etc.) via Supabase Edge Functions

## Prochaines étapes

Après avoir configuré Auth dans Supabase :

1. ✅ Phase 11.1 : Configuration Supabase Auth (ce guide)
2. ⏭️ Phase 11.2 : Schéma base de données multi-tenant
3. ⏭️ Phase 11.3 : Client Supabase et hooks d'authentification
4. ⏭️ Phase 11.4 : Pages d'authentification

## Support

Si vous rencontrez des problèmes :

- [Documentation Supabase Auth](https://supabase.com/docs/guides/auth)
- [Supabase Discord](https://discord.supabase.com)
- Vérifiez les logs dans **Authentication** → **Logs** dans le Dashboard
