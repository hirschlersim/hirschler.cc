/**
 * The one file to edit by hand. Everything else comes from GitHub.
 * Repositories are named as on GitHub; upper and lower case don't matter.
 */
interface PortfolioConfig {
  githubUser: string;
  /** Repos with this topic are published */
  topic: string;
  /** Shown first, in this order. All other projects follow, last push first. */
  featured: string[];
  /** Optional cover per repo. Without one, the first image in the README is used. */
  covers: Record<string, { /** Path inside the repo */ path: string; alt: string }>;
}

export const portfolio: PortfolioConfig = {
  githubUser: 'hirschlersim',
  topic: 'portfolio',
  featured: ['Oscilab', 'MultiRobot-CargoTransport', 'VeloSense', 'DC-Motor-Control'],
  covers: {
    'MultiRobot-CargoTransport': {
      path: 'media/architecture/robot-gripper.jpg',
      alt: 'Two LEGO EV3 robots with AprilTag markers on top and static grippers at the front, standing on a table.',
    },
  },
};
