// TypeScript interfaces for all Azure Cosmos DB documents

export interface UserDoc {
  id: string;           // Google sub (user ID)
  email: string;
  name: string;
  image: string;
  city?: string;
  country?: string;
  pledgeTaken: boolean;
  pledgeDate: string | null;
  createdAt: string;
}

export interface PledgeDoc {
  id: string;           // UUID
  userId: string;       // Google sub
  userName: string;
  city: string;
  country: string;
  pledgeText: string;
  isPublic: boolean;
  schoolId?: string;    // Set when pledge is part of a school group
  createdAt: string;
}

export type HeroCategory =
  | "civic-duty"
  | "honesty"
  | "kindness"
  | "courage"
  | "environment";

export interface HeroDoc {
  id: string;           // UUID
  nominatedBy: string;  // userId
  heroName: string;
  city: string;
  country: string;
  story: string;
  category: HeroCategory;
  upvotes: number;
  upvotedBy: string[];  // userIds
  approved: boolean;
  createdAt: string;
}

export type SceneVoteKey = "harmful" | "nuanced" | "overstated";

export interface SceneDoc {
  id: string;           // UUID
  movieTitle: string;
  sceneDescription: string;
  submittedBy: string;  // userId
  childImpactNote: string;
  alternateEnding: string;
  votes: Record<SceneVoteKey, number>;
  comments: SceneComment[];
  approved: boolean;
  createdAt: string;
}

export interface SceneComment {
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

export interface DrawingDoc {
  id: string;           // UUID
  userId: string;
  childName: string;
  childAge: number;
  parentUserId: string;
  imageUrl: string;     // base64 data URL — TODO: migrate to Azure Blob Storage
  caption: string;
  approved: boolean;
  createdAt: string;
}

export interface StatsDoc {
  id: "global";
  type: "global";
  totalPledges: number;
  totalHeroes: number;
  totalStories: number;
  totalDrawings: number;
  totalSchools: number;
  countriesReached: number;
  lastUpdated: string;
  // Mirror test vote counters: mirrorTest_q{n}_option_{a|b}
  [key: string]: unknown;
}

export interface DebateVote {
  yes: number;
  no: number;
  depends: number;
}

export interface DebateComment {
  id: string;
  topicId: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

// School pledge group
export interface SchoolDoc {
  id: string;           // schoolId — UUID
  schoolName: string;
  city: string;
  teacherName: string;
  studentCount: number;
  createdBy: string;    // userId
  createdAt: string;
}
