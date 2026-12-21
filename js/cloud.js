// Cloud sync is optional. The journal can start without loading Firebase.
import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {getFirestore,doc,setDoc,onSnapshot} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyC7GNtJui6hfjeZPfvpw93PMA9iHw3Es30",
  authDomain: "taqi-salah-checklist.firebaseapp.com",
  projectId: "taqi-salah-checklist",
  storageBucket: "taqi-salah-checklist.firebasestorage.app",
  messagingSenderId: "13518801942",
  appId: "1:13518801942:web:335fd3c500e8400d947937"
};

export function connectCloud() {
  const app=initializeApp(firebaseConfig);
  const auth=getAuth(app);
  const db=getFirestore(app);
  const provider=new GoogleAuthProvider();
  return {
    onUser: callback=>onAuthStateChanged(auth,callback),
    signIn: ()=>signInWithPopup(auth,provider),
    signOut: ()=>signOut(auth),
    watch: (uid,callback,onError)=>onSnapshot(doc(db,'users',uid),callback,onError),
    write: (uid,state)=>setDoc(doc(db,'users',uid),{
      state:JSON.parse(JSON.stringify(state)),updatedAt:Date.now()
    })
  };
}
