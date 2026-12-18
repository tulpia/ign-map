export interface TrailListImage {
  id: number;
  url: string;
}

// Trail as embedded in a list (GET /lists): only what a list view needs
export interface TrailListTrail {
  id: number;
  title: string;
  images: TrailListImage[];
}

export interface TrailList {
  id: number;
  name: string;
  trails: TrailListTrail[];
}
