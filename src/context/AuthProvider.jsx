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
    let cancelled = false
    let seq = 0
    let stopProfile = () => {}
    const stopAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      const mySeq = ++seq
      stopProfile()
      stopProfile = () => {}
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
      if (cancelled || mySeq !== seq) return
      stopProfile = subscribeToProfile(
        firebaseUser.uid,
        (p) => {
          if (cancelled || mySeq !== seq) return
          setProfile(p)
          if (!(p === null && registeringRef.current)) {
            setLoading(false)
          }
        },
        () => {
          if (cancelled || mySeq !== seq) return
          setLoading(false)
        },
      )
    })
    return () => {
      cancelled = true
      seq += 1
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
      setProfile((prev) => prev ?? { name, email, role: 'student' })
    } finally {
      registeringRef.current = false
      setLoading(false)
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
