export const workflowStepIds = ["discover", "design", "build", "deliver"] as const;

export type WorkflowStepId = (typeof workflowStepIds)[number];

export interface WorkflowStep {
  id: WorkflowStepId;
  index: string;
}

/** Sample workflow used to present the process; copy lives in messages/*.json. */
export const workflowSteps: readonly WorkflowStep[] = [
  { id: "discover", index: "01" },
  { id: "design", index: "02" },
  { id: "build", index: "03" },
  { id: "deliver", index: "04" },
];
