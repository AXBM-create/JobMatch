import { 
  db, 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  deleteDoc, 
  serverTimestamp 
} from "../firebase";
import { ApplicationResult } from "../types";

export async function saveApplicationToFirestore(userId: string, application: ApplicationResult) {
  if (!userId) return;
  try {
    const docRef = doc(db, "applications", application.id);
    await setDoc(docRef, {
      ...application,
      userId,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    console.log("Application saved to Firestore:", application.id);
  } catch (error) {
    console.error("Error saving to Firestore:", error);
  }
}

export async function loadUserApplicationsFromFirestore(userId: string): Promise<ApplicationResult[]> {
  if (!userId) return [];
  try {
    const q = query(
      collection(db, "applications"),
      where("userId", "==", userId)
    );
    const querySnapshot = await getDocs(q);
    const results: ApplicationResult[] = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      results.push({
        id: data.id || docSnap.id,
        createdAt: data.createdAt || new Date().toISOString(),
        targetJob: data.targetJob,
        resume: data.resume,
        coverLetter: data.coverLetter,
        language: data.language || "fr",
        tone: data.tone || "balanced",
      });
    });
    // Sort descending by date
    results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return results;
  } catch (error) {
    console.error("Error loading applications from Firestore:", error);
    return [];
  }
}

export async function deleteApplicationFromFirestore(applicationId: string) {
  try {
    const docRef = doc(db, "applications", applicationId);
    await deleteDoc(docRef);
    console.log("Application deleted from Firestore:", applicationId);
  } catch (error) {
    console.error("Error deleting from Firestore:", error);
  }
}
