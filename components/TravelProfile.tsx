import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { catalog, catalogDestinations } from "../services/catalogPlanner";
import { emptyPreferences, interests, recommendAttractions, type Preferences } from "../services/recommendations";
import { accountClient as client, type TravelerProfile } from "../services/supabaseService";
import type { Attraction } from "../types";
import { AttractionCard } from "./AttractionCard";

const regions = [...new Set(catalogDestinations.map(place => place.region))].sort();
const returnUrl = () => new URL(`${import.meta.env.BASE_URL}?view=profile`, window.location.origin).href;
const guestKey = "raah-guest-preferences";

function readGuest(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(guestKey) ?? "null");
    if (!Array.isArray(saved?.interests)) return emptyPreferences;
    return {
      interests: interests.filter(interest => saved.interests.includes(interest)),
      region: regions.includes(saved.region) ? saved.region : "",
      pace: saved.pace === "active" || saved.pace === "relaxed" ? saved.pace : "any",
    };
  } catch { return emptyPreferences; }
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
  if (!client) return <p>Accounts are unavailable on this deployment. You can still save travel preferences on this browser.</p>;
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
    <section className="travel-profile-panel" aria-labelledby="account-title">
      <h2 id="account-title">{title}</h2>
      <form key={action} className="profile-form" onSubmit={submit}>
        {action !== "reset" && <label>Email<input name="email" type="email" autoComplete="email" required /></label>}
        {action !== "forgot" && <label>{action === "reset" ? "New password" : "Password"}<input name="password" type="password"
          autoComplete={action === "sign-in" ? "current-password" : "new-password"} minLength={action === "sign-in" ? undefined : 8} required /></label>}
        <button className="ui-button button-primary" disabled={busy}>{busy ? "Please wait…" : action === "forgot" ? "Send reset link" : title}</button>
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
  const [guest] = useState(readGuest);
  const [preferences, setPreferences] = useState(guest);
  const [saved, setSaved] = useState(guest);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(!session);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const userId = session?.user.id;
  const results = recommendAttractions(catalog, saved);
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
          setSaved(answers);
        } else {
          setSaved(emptyPreferences);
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
    setBusy(true);
    try {
      if (userId && client) {
        const profile: TravelerProfile = { user_id: userId, display_name: name.trim(), ...preferences };
        const { error } = await client.from("traveler_profiles").upsert(profile);
        if (error) throw error;
        setNotice("Profile saved to your account.");
      } else {
        localStorage.setItem(guestKey, JSON.stringify(preferences));
        setNotice("Preferences saved on this browser.");
      }
      setSaved(preferences);
    } catch {
      setError("Your preferences couldn’t be saved. Please try again.");
      setSaved(preferences);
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

  if (!ready) return <p role="status">Checking your account…</p>;
  if (recovery) return <AccountForm recovery onRecovered={finishRecovery} />;
  return (
    <div className="travel-profile">
      <h1>For you</h1>
      <div className="profile-layout">
        <section className="travel-profile-panel" aria-labelledby="preferences-title">
          <h2 id="preferences-title">What would you like to explore?</h2>
          {!loaded && !error && <p role="status">Loading your preferences…</p>}
          {loaded && <form className="profile-form" onSubmit={save}>
            {session && <label>Display name<input value={name} onChange={event => setName(event.target.value)} maxLength={80} autoComplete="name" /></label>}
            <fieldset disabled={busy}>
              <legend>What interests you? Choose one or more.</legend>
              <div className="profile-interests">
                {interests.map(interest => <label key={interest}>
                  <input type="checkbox" checked={preferences.interests.includes(interest)}
                    onChange={event => setPreferences(current => ({ ...current, interests: event.target.checked
                      ? [...current.interests, interest] : current.interests.filter(item => item !== interest) }))} />
                  {interest}
                </label>)}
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
            <button className="ui-button button-primary" disabled={busy}>{busy ? "Please wait…" : "Save and show my picks"}</button>
          </form>}
          {error && <p role="alert" className="catalog-error">{error}</p>}
          {notice && <p role="status">{notice}</p>}
        </section>
        {session ? <section className="travel-profile-panel" aria-labelledby="profile-account">
          <h2 id="profile-account">Your account</h2>
          <p>{session.user.email}</p>
          <button className="ui-button button-outline" onClick={signOut} disabled={busy}>Sign out</button>
        </section> : <AccountForm recovery={false} onRecovered={finishRecovery} />}
      </div>
      {saved.interests.length > 0 && <section className="profile-results" aria-labelledby="recommended-title">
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
