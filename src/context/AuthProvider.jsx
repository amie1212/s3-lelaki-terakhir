import { useEffect, useRef, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { auth } from '../firebase.js'
import { ensureUserProfile, subscribeToProfile } from '../services/users.js'
import { AuthContext } from './auth-context.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null) // NEW, next to user and loading
  const [loading, setLoading] = useState(true) // true until Firebase answers
  const registeringRef = useRef(false)

  // Listen, don't ask: runs once on load and on every sign-in / sign-out.
  useEffect(() => {
    let stopProfile = () => {}
    const stopAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      stopProfile()
      setUser(firebaseUser)
      if (!firebaseUser) {
        setProfile(null)
        setLoading(false)
        return
      }
      setLoading(true) // wait for the role before showing role-based pages
      // register() writes the profile with the real name after updateProfile;
      // skipping here avoids a race that could overwrite the name with ''.
      if (!registeringRef.current) {
        try {
          await ensureUserProfile(firebaseUser)
        } catch (err) {
          console.error(err)
        }
      }
      stopProfile = subscribeToProfile(
        firebaseUser.uid,
        (p) => {
          setProfile(p)
          setLoading(false)
        },
        () => setLoading(false),
      )
    })
    return () => {
      stopAuth()
      stopProfile()
    } // two listeners, two cleanups
  }, [])

  async function register(name, email, password) {
    registeringRef.current = true
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(credential.user, { displayName: name })
      await ensureUserProfile(credential.user, name)
      setUser({ ...credential.user, displayName: name }) // show the name at once
    } finally {
      registeringRef.current = false
    }
  }

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  function loginWithGoogle() {
    return signInWithPopup(auth, new GoogleAuthProvider())
  }

  function logout() {
    return signOut(auth)
  }

  const role = profile?.role ?? null
  const value = { user, profile, role, loading, register, login, loginWithGoogle, logout }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
