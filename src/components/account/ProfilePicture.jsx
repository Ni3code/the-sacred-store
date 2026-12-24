import { useEffect, useRef, useState } from "react";
import { Camera, ChevronRight, Upload, UserRound, X } from "lucide-react";

const avatars = [
  {
    name: "The Origin", background: "var(--action)", color: "var(--paper)",
    art: <><circle cx="32" cy="32" r="19"/><path d="M17 44 32 14 47 44Z"/><circle cx="32" cy="34" r="4" fill="currentColor"/></>,
  },
  {
    name: "First Light", background: "var(--tab-active-surface)", color: "var(--secondary)",
    art: <><path d="M12 39h40M17 44h30M24 49h16M22 39a10 10 0 0 1 20 0"/>
      {Array.from({ length: 11 }, (_, i) => <path key={i} d="M32 25V17" transform={`rotate(${i * 16 - 80} 32 39)`}/>)}</>,
  },
  {
    name: "Wild Bloom", background: "var(--secondary)", color: "var(--paper)",
    art: Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx="32" cy="32" rx="7" ry="20" transform={`rotate(${i * 30} 32 32)`}/>),
  },
  {
    name: "Still Water", background: "var(--accent-soft)", color: "var(--action)",
    art: <><circle cx="32" cy="21" r="6" fill="currentColor"/>
      {[31, 37, 43, 49].map(y => <path key={y} d={`M13 ${y}q5 -5 10 0t10 0t10 0t9 0`}/>)}</>,
  },
  {
    name: "Inner Quiet", background: "var(--surface-inverse)", color: "var(--paper)",
    art: <><path d="M35 12a20 20 0 1 0 17 28A21 21 0 0 1 35 12Z"/><path fill="currentColor" d="m44 14 1.8 7.2L53 23l-7.2 1.8L44 32l-1.8-7.2L35 23l7.2-1.8Z"/></>,
  },
  {
    name: "New Growth", background: "var(--secondary-soft)", color: "var(--secondary)",
    art: <path d="M32 51V29M32 32Q18 22 32 10Q46 22 32 32ZM32 39Q14 40 13 24Q30 25 32 39ZM32 45Q50 46 51 30Q34 31 32 45Z"/>,
  },
];

export function ProfilePicture({ picture }) {
  const avatar = avatars.find(item => item.name === picture);
  if (avatar) return <svg viewBox="0 0 64 64" className="profile-picture" aria-hidden="true"
    style={{ background: avatar.background, color: avatar.color }}
    stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    {avatar.art}
  </svg>;
  if (picture?.startsWith("data:image/")) return <img className="profile-picture" src={picture} alt="Profile photo"/>;
  return <span className="profile-picture"><UserRound size={34} strokeWidth={1.25} aria-hidden="true"/></span>;
}

// Keep only a small square preview in the demo account.
async function preparePhoto(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 320;
    const ctx = canvas.getContext("2d");
    const side = Math.min(bitmap.width, bitmap.height);
    ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 320, 320);
    return canvas.toDataURL("image/webp", 0.88);
  } finally {
    bitmap.close();
  }
}

function PictureDialog({ picture, onChange, close }) {
  const dialog = useRef(null);
  const heading = useRef(null);
  const input = useRef(null);
  const [avatar, setAvatar] = useState(avatars.find(item => item.name === picture)?.name);
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    return () => modal.close();
  }, []);

  useEffect(() => { heading.current.focus(); }, [photo]);

  async function upload(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = "";
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Choose a JPG, PNG or WebP file up to 5 MB.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      setPhoto(await preparePhoto(file));
    } catch {
      setError("We couldn’t read that photo. Try another image.");
    } finally {
      setBusy(false);
    }
  }

  return <dialog ref={dialog} className="profile-dialog picture-dialog" aria-labelledby="photo-title" onCancel={close}>
    <header>
      <h2 id="photo-title" ref={heading} tabIndex={-1}>{photo ? "Preview photo" : "Choose profile photo"}</h2>
      <button type="button" className="profile-link" aria-label="Close photo picker" onClick={close}><X size={19}/></button>
    </header>
    {photo ? <div className="picture-preview"><ProfilePicture picture={photo}/></div> : <>
      <h3 id="avatar-title">Choose a Sacred avatar</h3>
      <div className="picture-presets" role="group" aria-labelledby="avatar-title">
        {avatars.map(({ name }) => <button key={name} type="button" disabled={busy} aria-pressed={avatar === name}
          onClick={() => { setAvatar(name); setError(""); }}>
          <ProfilePicture picture={name}/>{name}
        </button>)}
      </div>
      <div className="picture-sources">
        <button type="button" disabled={busy} onClick={() => input.current.click()} aria-describedby="photo-formats">
          <Upload size={21} strokeWidth={1.5} aria-hidden="true"/>
          <span>{busy ? "Reading photo…" : "Upload from device"}<small id="photo-formats">JPG, PNG or WebP up to 5 MB</small></span>
          <ChevronRight size={17} aria-hidden="true"/>
        </button>
        <input hidden ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={upload}/>
        {error && <p className="picture-error" role="alert">{error}</p>}
      </div>
    </>}
    <footer>
      <button className="profile-link" type="button" onClick={photo ? () => setPhoto(null) : close}>{photo ? "Back" : "Cancel"}</button>
      <button className="block-button" type="button" disabled={busy || (!photo && !avatar)} onClick={() => { onChange(photo || avatar); close(); }}>
        {photo ? "Use photo" : "Use avatar"}
      </button>
    </footer>
  </dialog>;
}

export function PicturePicker({ picture, onChange }) {
  const [open, setOpen] = useState(false);
  return <div className="picture-upload profile-wide">
    <ProfilePicture picture={picture}/>
    <div className="profile-actions">
      <button className="secondary-button" type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Camera size={17} strokeWidth={1.5} aria-hidden="true"/>{picture ? "Change photo" : "Upload photo"}
      </button>
      {picture && <button className="profile-link" type="button" onClick={() => onChange(null)}>Remove</button>}
    </div>
    {open && <PictureDialog picture={picture} onChange={onChange} close={() => setOpen(false)}/>}
  </div>;
}
