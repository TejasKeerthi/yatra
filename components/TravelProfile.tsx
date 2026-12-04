import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Compass, Landmark, Mountain, ShoppingBag, TreePine, Waves, Waypoints } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { catalog, catalogDestinations } from "../services/catalogPlanner";
import { emptyPreferences, interests, recommendAttractions, type Preferences } from "../services/recommendations";
import { accountClient as client, type TravelerProfile } from "../services/supabaseService";
import type { Attraction } from "../types";
import { AttractionCard } from "./AttractionCard";
import { AttractionPhoto, PhotoCredit } from "./AttractionPhoto";

const regions = [...new Set(catalogDestinations.map(place => place.region))].sort();
const returnUrl = () => new URL(`${import.meta.env.BASE_URL}?view=profile`, window.location.origin).href;
const interestIcons = [Mountain, Waypoints, Landmark, Waves, TreePine, ShoppingBag];
const accountPhoto = catalog.find(place => place.name === "Ellora Caves");

function ProfilePhoto() {
  if (!accountPhoto) return null;
  return <figure className="profile-photo">
    <div className="profile-photo-frame">
      <AttractionPhoto attraction={accountPhoto} eager />
      <figcaption>{accountPhoto.name}<small>{accountPhoto.region}</small></figcaption>
    </div>
    <PhotoCredit attraction={accountPhoto} />
  </figure>;
}

export function useTravelSession(onRecovery: () => void) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!client);
  const [recovery, setRecovery] = useState(false);
  useEffect(() => {
    const subscription = client?.auth.onAuthStateChange((event, current) => {
      setSession(current);
      setReady(true);
      if (event === "PASSWORD_RECOVERY") {
        setRecovery(true);
        onRecovery();
      }
    }).data.subscription;
    return () => subscription?.unsubscribe();
  }, [onRecovery]);
  return { session, ready, recovery, finishRecovery: () => setRecovery(false) };
}

type AuthMode = "sign-in" | "register" | "forgot" | "reset";

function AccountForm({ recovery, onRecovered }: { recovery: boolean; onRecovered: () => void }) {
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const action = recovery ? "reset" : mode;
  if (!client) return <p>Account access is unavailable on this deployment. You can still explore the catalog and plan a trip.</p>;
  const auth = client.auth;
  const title = { "sign-in": "Sign in", register: "Create an account", forgot: "Reset your password", reset: "Set a new password" }[action];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (action === "forgot") {
        const result = await auth.resetPasswordForEmail(email, { redirectTo: returnUrl() });
        if (result.error) throw result.error;
        setNotice("If an account exists, you’ll get a password reset link.");
      } else if (action === "register") {
        const result = await auth.signUp({ email, password, options: { emailRedirectTo: returnUrl() } });
        if (result.error) throw result.error;
        if (!result.data.session) setNotice("Check your email to confirm your account, then sign in.");
      } else if (action === "reset") {
        const result = await auth.updateUser({ password });
        if (result.error) throw result.error;
        onRecovered();
      } else {
        const result = await auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <section className="travel-profile-panel profile-auth-panel" aria-labelledby="account-title">
      <span className="profile-emblem"><Compass size={24} aria-hidden="true" /></span>
      <h1 id="account-title">{title}</h1>
      {action === "sign-in" && <p>Sign in to see places picked for the way you travel.</p>}
      <form key={action} className="profile-form" onSubmit={submit}>
        {action !== "reset" && <label>Email<input name="email" type="email" autoComplete="email" required /></label>}
        {action !== "forgot" && <label>{action === "reset" ? "New password" : "Password"}<input name="password" type="password"
          autoComplete={action === "sign-in" ? "current-password" : "new-password"} minLength={action === "sign-in" ? undefined : 8} required /></label>}
        <button className="ui-button button-primary" disabled={busy}>{busy ? "Please wait…" : action === "forgot" ? "Send reset link" : title}<ArrowRight size={16} aria-hidden="true" /></button>
      </form>
      {error && <p role="alert" className="catalog-error">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {!recovery && <div className="profile-actions">
        {(["sign-in", "register", "forgot"] as const).filter(option => option !== mode).map(option => (
          <button key={option} type="button" className="ui-button button-outline" disabled={busy} onClick={() => {
            setMode(option); setNotice(""); setError("");
          }}>{option === "forgot" ? "Forgot password?" : option === "register" ? "Create an account" : "Sign in"}</button>
        ))}
      </div>}
    </section>
  );
}

interface Props {
  session: Session | null;
  ready: boolean;
  recovery: boolean;
  finishRecovery: () => void;
  selected: Attraction[];
  onToggle: (attraction: Attraction) => void;
  onDetails: (attraction: Attraction) => void;
}

export function TravelProfile({ session, ready, recovery, finishRecovery, selected, onToggle, onDetails }: Props) {
  const [preferences, setPreferences] = useState(emptyPreferences);
  const [saved, setSaved] = useState<Preferences | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const userId = session?.user.id;
  const results = saved ? recommendAttractions(catalog, saved) : [];
  const selectedIds = new Set(selected.map(place => place.id));

  useEffect(() => {
    if (!userId || !client) return;
    let current = true;
    void (async () => {
      try {
        const { data, error } = await client.from("traveler_profiles").select("*").eq("user_id", userId).maybeSingle();
        if (!current) return;
        if (error) throw error;
        if (data) {
          setName(data.display_name);
          const answers = { interests: data.interests, region: data.region, pace: data.pace };
          setPreferences(answers);
          setSaved(answers.interests.length ? answers : null);
        }
        setLoaded(true);
      } catch {
        if (current) setError("Your profile couldn’t load. Reopen this page to try again.");
      }
    })();
    return () => { current = false; };
  }, [userId]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!preferences.interests.length) {
      setError("Choose at least one interest.");
      return;
    }
    if (!userId || !client) return;
    setBusy(true);
    try {
      const profile: TravelerProfile = { user_id: userId, display_name: name.trim(), ...preferences };
      const { error } = await client.from("traveler_profiles").upsert(profile);
      if (error) throw error;
      setSaved(preferences);
      setEditing(false);
      setNotice("Preferences saved.");
    } catch {
      setError("Your preferences couldn’t be saved. Please try again.");
    } finally { setBusy(false); }
  }

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      const response = await client?.auth.signOut({ scope: "local" });
      if (response?.error) throw response.error;
    } catch { setError("Couldn’t sign out. Please try again."); }
    finally { setBusy(false); }
  }

  if (!ready) return <p className="loading-state" role="status">Checking your account…</p>;
  if (recovery || !session) return (
    <div className="travel-profile profile-layout profile-auth">
      <AccountForm recovery={recovery} onRecovered={finishRecovery} />
      <ProfilePhoto />
    </div>
  );

  const showQuiz = loaded && (!saved || editing);
  return (
    <div className="travel-profile">
      <div className="profile-heading">
        <div>
          <h1>{showQuiz ? saved ? "Edit your travel preferences" : "Make India your own" : "For you"}</h1>
          <p>{showQuiz ? "Tell us how you like to travel and we’ll find attractions that fit." : session.user.email}</p>
        </div>
        <div className="profile-actions">
          {saved && !editing && <button className="ui-button button-outline" onClick={() => {
            setPreferences(saved); setNotice(""); setError(""); setEditing(true);
          }}>Edit preferences</button>}
          <button className="ui-button button-outline" onClick={signOut} disabled={busy}>Sign out</button>
        </div>
      </div>
      {!loaded && !error && <p role="status">Loading your preferences…</p>}
      {error && <p role="alert" className="catalog-error">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {showQuiz && <div className="profile-layout">
        <section className="travel-profile-panel" aria-labelledby="preferences-title">
          <h2 id="preferences-title">{saved ? "Your travel style" : "What would you like to explore?"}</h2>
          <form className="profile-form" onSubmit={save}>
            <label>Display name <input value={name} onChange={event => setName(event.target.value)} maxLength={80} autoComplete="name" /></label>
            <fieldset disabled={busy}>
              <legend>Interests · choose one or more</legend>
              <div className="profile-interests">
                {interests.map((interest, index) => {
                  const Icon = interestIcons[index];
                  return <label key={interest}>
                    <Icon size={21} aria-hidden="true" />
                    <span>{interest}</span>
                    <input type="checkbox" checked={preferences.interests.includes(interest)}
                      onChange={event => setPreferences(current => ({ ...current, interests: event.target.checked
                        ? [...current.interests, interest] : current.interests.filter(item => item !== interest) }))} />
                  </label>;
                })}
              </div>
            </fieldset>
            <label>Where would you like to go?
              <select value={preferences.region} onChange={event => setPreferences(current => ({ ...current, region: event.target.value }))}>
                <option value="">Anywhere in India</option>
                {regions.map(region => <option key={region}>{region}</option>)}
              </select>
            </label>
            <label>What pace suits you?
              <select value={preferences.pace} onChange={event => setPreferences(current => ({ ...current, pace: event.target.value as Preferences["pace"] }))}>
                <option value="any">A bit of everything</option><option value="relaxed">Relaxed sightseeing</option><option value="active">Active days</option>
              </select>
            </label>
            <div className="profile-actions">
              <button className="ui-button button-primary" disabled={busy}>
                {busy ? "Saving…" : saved ? "Save preferences" : "Show my recommendations"} <ArrowRight size={16} aria-hidden="true" />
              </button>
              {saved && <button type="button" className="ui-button button-outline" disabled={busy}
                onClick={() => { setEditing(false); setError(""); }}>Cancel</button>}
            </div>
          </form>
        </section>
        <ProfilePhoto />
      </div>}
      {saved && !editing && <section className="profile-results" aria-labelledby="recommended-title">
        <h2 id="recommended-title">Recommended attractions</h2>
        {results.length === 0 ? <p>No catalog matches in that region. Try another region or add more interests.</p> :
          <div className="place-grid">{results.map(({ attraction, matches }) => (
            <div key={attraction.id} className="profile-result">
              <p>Matches {matches.join(" · ")}</p>
              <AttractionCard attraction={attraction} isSelected={selectedIds.has(attraction.id)} onToggle={onToggle} onViewDetails={onDetails} />
            </div>
          ))}</div>}
      </section>}
    </div>
  );
}
