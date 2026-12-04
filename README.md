# LoopVideos

Plugin [BetterDiscord](https://betterdiscord.app/) qui ajoute deux boutons à la barre de contrôle des vidéos de Discord :

- **Boucle** : les vidéos recommencent automatiquement à la fin. Le réglage est global (il s'applique à toutes les vidéos) et il est sauvegardé.
- **Picture-in-Picture** : regardez la vidéo dans une petite fenêtre flottante, par-dessus vos autres applications, pendant que vous continuez à discuter.
<img width="556" height="235" alt="image" src="https://github.com/user-attachments/assets/b8332fd5-c012-45fb-a2d8-132a6d13eee5" />

## Fonctionnalités

- Boutons intégrés à la barre du lecteur vidéo, avec le style de Discord.
- Bouton Boucle en couleur quand la boucle est activée.
- Bouton Picture-in-Picture en couleur pendant que la vidéo est dans la fenêtre flottante. Un deuxième clic la ramène dans Discord.
- Réglages dans BetterDiscord : boucle activée ou non par défaut, bouton Picture-in-Picture affiché ou caché.
- Interface en français ou en anglais, selon la langue de Discord.
- Boutons utilisables au clavier (Tab, puis Entrée ou Espace).
- Quand le plugin est désactivé, tout redevient exactement comme avant.

## Prérequis

- L'application Discord pour ordinateur (pas la version navigateur).
- BetterDiscord 1.14 ou plus récent.

## Installation

### Méthode simple

1. Téléchargez [`LoopVideos.plugin.js`](LoopVideos.plugin.js) (cliquez dessus, puis sur le bouton de téléchargement).
2. Dans Discord : **Paramètres → BetterDiscord → Plugins → Ouvrir le dossier des plugins**.
3. Déposez le fichier dans ce dossier, puis activez **LoopVideos**.

### Avec PowerShell (Windows)

```powershell
Invoke-WebRequest "https://raw.githubusercontent.com/MrCookie112/LoopVideos/main/LoopVideos.plugin.js" -OutFile "$env:APPDATA\BetterDiscord\plugins\LoopVideos.plugin.js"
```

Pour mettre à jour, relancez simplement cette commande.

## Utilisation

Ouvrez une vidéo envoyée dans un salon. Les deux boutons apparaissent dans la barre de contrôle :

- le bouton **Boucle**, à côté du bouton Lecture ;
- le bouton **Picture-in-Picture**, à côté du plein écran.

Les réglages sont dans **Paramètres → BetterDiscord → Plugins**, sur l'icône d'engrenage de LoopVideos. Ils s'appliquent tout de suite, sans redémarrer Discord.

## Problèmes connus

- Une mise à jour de Discord peut casser le plugin, parce qu'il repère le lecteur vidéo grâce aux noms internes de Discord, qui changent parfois.
- Si les boutons n'apparaissent plus : désactivez puis réactivez le plugin, ou faites **Ctrl+R**.
- Si le problème continue, ouvrez une **Issue** sur ce dépôt en indiquant votre version de BetterDiscord et une capture d'écran.

## Avertissement

Les plugins clients modifient Discord, ce qui va contre ses conditions d'utilisation. Utilisez-les à vos risques. Ce plugin n'est pas affilié à Discord ni à BetterDiscord.

## Licence

[MIT](LICENSE) © MrCookie

---

## English

**LoopVideos** is a BetterDiscord plugin that adds two buttons to Discord's video player:

- **Loop**: videos restart automatically when they end. The setting is global and saved.
- **Picture-in-Picture**: watch the video in a small floating window while you keep chatting.

The interface follows Discord's language (French or English). Settings are in **Settings → BetterDiscord → Plugins → LoopVideos (gear icon)**. Disabling the plugin restores everything exactly as it was.

**Requirements:** Discord desktop app and BetterDiscord 1.14 or newer.

**Install:** download [`LoopVideos.plugin.js`](LoopVideos.plugin.js) and drop it into your BetterDiscord plugins folder (**Settings → BetterDiscord → Plugins → Open Plugins Folder**), then enable it. A Discord update can break the plugin: open an Issue if the buttons stop showing up.

Client mods break Discord's Terms of Service: use at your own risk. Not affiliated with Discord or BetterDiscord. Licensed under [MIT](LICENSE).
