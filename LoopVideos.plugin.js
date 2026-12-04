/**
 * @name LoopVideos
 * @author MrCookie
 * @version 1.0.0
 * @description Ajoute des boutons Boucle et Picture-in-Picture à la barre de contrôle des vidéos. Le réglage de boucle est global et sauvegardé.
 * @source https://github.com/MrCookie112/LoopVideos
 * @website https://github.com/MrCookie112/LoopVideos
 */

const NAME = "LoopVideos";
const VIDEO_SEL = 'video[class*="videoInner_"]';
const ROOT_SEL = '[class*="videoContInnerRelative_"]';
const BAR_SEL = '[class*="videoControlsCont_"]';

const ICONS = {
    loop: "M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z",
    pip: "M19 11h-8v6h8v-6zm4 8V5c0-1.1-.9-2-2-2H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2zm-2 .02H3V4.97h18v14.05z"
};

const STRINGS = {
    fr: {
        loopOn: "Boucle activée",
        loopOff: "Boucle désactivée",
        pip: "Picture-in-Picture",
        pipExit: "Quitter le Picture-in-Picture",
        pipError: "Picture-in-Picture impossible : ",
        setLoop: "Lecture en boucle",
        setLoopNote: "Les vidéos recommencent automatiquement à la fin. C'est le même réglage que le bouton Boucle du lecteur.",
        setPip: "Bouton Picture-in-Picture",
        setPipNote: "Affiche un bouton pour regarder la vidéo dans une petite fenêtre flottante."
    },
    en: {
        loopOn: "Loop on",
        loopOff: "Loop off",
        pip: "Picture-in-Picture",
        pipExit: "Exit Picture-in-Picture",
        pipError: "Picture-in-Picture failed: ",
        setLoop: "Loop videos",
        setLoopNote: "Videos restart automatically when they end. Same setting as the Loop button in the player.",
        setPip: "Picture-in-Picture button",
        setPipNote: "Shows a button to watch the video in a small floating window."
    }
};

const CSS = `
.lv-btn { display:flex; align-items:center; justify-content:center; flex:0 0 auto;
          cursor:pointer; color:#fff; opacity:.7; padding:0 4px;
          transition:opacity .15s, color .15s; }
.lv-btn:hover, .lv-btn:focus-visible { opacity:1; }
.lv-btn.lv-on { color:var(--brand-500, #5865f2); opacity:1; }
.lv-btn svg { width:20px; height:20px; pointer-events:none; }
`;

module.exports = class LoopVideos {
    constructor(meta) {
        this.meta = meta;
        this.running = false;
        this.pending = 0;
        this.original = new WeakMap(); // vidéo -> état d'origine, restauré à l'arrêt
        this.onPipChange = () => this.paintAll();
        this.loadSettings();
    }

    loadSettings() {
        this.loop = BdApi.Data.load(NAME, "loop") ?? true;
        this.showPip = BdApi.Data.load(NAME, "showPip") ?? true;
    }

    get t() {
        const locale = BdApi.Webpack.getStore("LocaleStore")?.locale || navigator.language || "en";
        return String(locale).toLowerCase().startsWith("fr") ? STRINGS.fr : STRINGS.en;
    }

    start() {
        this.running = true;
        this.loadSettings();
        BdApi.DOM.addStyle(NAME, CSS);

        this.observer = new MutationObserver(() => this.schedule());
        this.observer.observe(document.body, { childList: true, subtree: true });
        document.addEventListener("enterpictureinpicture", this.onPipChange, true);
        document.addEventListener("leavepictureinpicture", this.onPipChange, true);

        this.scan();
    }

    stop() {
        this.running = false;
        this.observer?.disconnect();
        this.observer = null;
        if (this.pending) cancelAnimationFrame(this.pending);
        this.pending = 0;
        document.removeEventListener("enterpictureinpicture", this.onPipChange, true);
        document.removeEventListener("leavepictureinpicture", this.onPipChange, true);

        const pipVideo = document.pictureInPictureElement;
        if (pipVideo?.matches?.(VIDEO_SEL)) document.exitPictureInPicture().catch(() => { });

        document.querySelectorAll(".lv-btn").forEach(b => b.remove());
        document.querySelectorAll(VIDEO_SEL).forEach(v => this.restore(v));
        BdApi.DOM.removeStyle(NAME);
    }

    // --- État d'origine des vidéos ---

    remember(video) {
        if (!this.original.has(video)) {
            this.original.set(video, { loop: video.loop, disablePictureInPicture: video.disablePictureInPicture });
        }
    }

    restore(video) {
        const o = this.original.get(video);
        if (!o) return;
        video.loop = o.loop;
        video.disablePictureInPicture = o.disablePictureInPicture;
        this.original.delete(video);
    }

    // --- Recherche des lecteurs vidéo ---

    schedule() {
        if (this.pending) return;
        this.pending = requestAnimationFrame(() => {
            this.pending = 0;
            this.scan();
        });
    }

    isGroup(el) {
        return el && typeof el.className === "string" && el.className.includes("videoControlsGroup") && el.children.length > 0;
    }

    scan() {
        if (!this.running) return;
        const videos = document.querySelectorAll(VIDEO_SEL);
        if (!videos.length) return;

        for (const video of videos) {
            this.remember(video);
            if (video.loop !== this.loop) video.loop = this.loop;

            const root = video.closest(ROOT_SEL) || video.parentElement;
            const bar = root?.querySelector(BAR_SEL);
            if (!bar) continue;

            const item = bar.querySelector('[class*="controlsBarItem_"]');
            const itemCls = item ? [...item.classList].find(c => c.startsWith("controlsBarItem_")) : null;

            if (!bar.querySelector(".lv-loop")) {
                const btn = this.makeBtn("loop", itemCls, () => this.toggleLoop());
                this.paintLoop(btn);
                const first = bar.firstElementChild;
                if (!first) bar.prepend(btn);
                else if (this.isGroup(first)) first.firstElementChild.after(btn);
                else first.after(btn);
            }

            const pipBtn = bar.querySelector(".lv-pip");
            if (this.showPip && !pipBtn && document.pictureInPictureEnabled) {
                const btn = this.makeBtn("pip", itemCls, () => {
                    const v = this.videoFor(btn) || video;
                    if (v.isConnected) this.togglePip(v);
                });
                this.paintPip(btn);
                const last = bar.lastElementChild;
                if (!last) bar.append(btn);
                else if (this.isGroup(last)) last.lastElementChild.before(btn);
                else last.before(btn);
            } else if (!this.showPip && pipBtn) {
                pipBtn.remove();
            }
        }
    }

    videoFor(btn) {
        return btn.closest(ROOT_SEL)?.querySelector(VIDEO_SEL) ?? null;
    }

    // --- Boutons ---

    makeIcon(path) {
        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("fill", "currentColor");
        svg.setAttribute("aria-hidden", "true");
        const p = document.createElementNS(NS, "path");
        p.setAttribute("d", path);
        svg.append(p);
        return svg;
    }

    makeBtn(kind, itemCls, onClick) {
        const b = document.createElement("div");
        b.className = `lv-btn lv-${kind}` + (itemCls ? " " + itemCls : "");
        b.setAttribute("role", "button");
        b.tabIndex = 0;
        b.append(this.makeIcon(ICONS[kind]));

        const activate = e => { e.preventDefault(); e.stopPropagation(); onClick(); };
        b.addEventListener("mousedown", e => e.stopPropagation());
        b.addEventListener("click", activate);
        b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") activate(e); });
        return b;
    }

    setLabel(btn, label, pressed) {
        btn.title = label;
        btn.setAttribute("aria-label", label);
        btn.setAttribute("aria-pressed", String(pressed));
        btn.classList.toggle("lv-on", pressed);
    }

    paintLoop(btn) {
        this.setLabel(btn, this.loop ? this.t.loopOn : this.t.loopOff, this.loop);
    }

    paintPip(btn) {
        const v = this.videoFor(btn);
        const active = !!v && document.pictureInPictureElement === v;
        this.setLabel(btn, active ? this.t.pipExit : this.t.pip, active);
    }

    paintAll() {
        document.querySelectorAll(".lv-loop").forEach(b => this.paintLoop(b));
        document.querySelectorAll(".lv-pip").forEach(b => this.paintPip(b));
    }

    // --- Actions ---

    setLoop(value) {
        this.loop = value;
        BdApi.Data.save(NAME, "loop", value);
        if (!this.running) return;
        document.querySelectorAll(VIDEO_SEL).forEach(v => { this.remember(v); v.loop = value; });
        this.paintAll();
    }

    toggleLoop() {
        this.setLoop(!this.loop);
    }

    async togglePip(video) {
        try {
            if (document.pictureInPictureElement === video) {
                await document.exitPictureInPicture();
            } else {
                this.remember(video);
                video.disablePictureInPicture = false;
                await video.requestPictureInPicture();
            }
        } catch (e) {
            BdApi.UI.showToast(this.t.pipError + e.message, { type: "error" });
        }
    }

    getSettingsPanel() {
        this.loadSettings();
        const t = this.t;
        return BdApi.UI.buildSettingsPanel({
            settings: [
                { type: "switch", id: "loop", name: t.setLoop, note: t.setLoopNote, value: this.loop },
                { type: "switch", id: "showPip", name: t.setPip, note: t.setPipNote, value: this.showPip }
            ],
            onChange: (_category, id, value) => {
                if (id === "loop") {
                    this.setLoop(value);
                } else if (id === "showPip") {
                    this.showPip = value;
                    BdApi.Data.save(NAME, "showPip", value);
                    this.scan();
                }
            }
        });
    }
};