
export enum MatchStatus {
  UPCOMING = 'upcoming',
  LIVE = 'live',
  FINISHED = 'finished'
}

export interface Team {
  name: string;
  logo?: string;
  form: string[]; // e.g., ['W', 'L', 'D', 'W', 'W']
}

export interface Match {
  id: string;
  league: string;
  homeTeam: Team;
  awayTeam: Team;
  date: string;
  status: MatchStatus;
  prediction?: Prediction;
}

export interface Prediction {
  homeWinProb: number;
  drawProb: number;
  awayWinProb: number;
  predictedScore: {
    home: number;
    away: number;
  };
  reasoning: string;
  keyInsights: string[];
  sources: { title: string; uri: string }[];
}

export interface League {
  id: string;
  name: string;
  country: string;
}
