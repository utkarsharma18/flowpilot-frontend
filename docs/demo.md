# Frontend demo walkthrough

Start the stack from the [backend repository](https://github.com/utkarsharma18/flowpilot-backend#run-the-full-stack-with-docker) and open [FlowPilot](http://127.0.0.1:8081). Register a demo account and create an organization called **Operations Demo**.

## Purchase approval

1. In **Workflows**, create and publish the purchase graph from the [application walkthrough](https://github.com/utkarsharma18/flowpilot-backend#walkthrough). To match the screenshot, insert a **Decision** after **Collect receipt** with `input.amount`, `GREATER_THAN`, and numeric value `500`. Connect **TRUE** to **Review purchase** and **FALSE** to **Accepted**. Open **Version history → View snapshot** to show the immutable graph.
2. In **Workflow runs**, launch the published version with `{"amount":750}`. Open **My tasks → Collect receipt** and complete it. Then open **Review purchase**, enter a decision comment, and select **Approve**.
3. Open **View run**. Show the pinned version, final outcome, and execution timeline.

![Published purchase approval graph with conditional routing](images/purchase-designer.png)

![Review purchase task with a decision comment and approve and reject actions](images/purchase-approval.png)

![Completed purchase run with its pinned version and execution timeline](images/purchase-timeline.png)

## Employee onboarding

1. Build and publish a graph from **Start** to a **Parallel split**, with **Prepare equipment** and **Set up access** as separate assigned tasks. Route both tasks through the same **Parallel join**, then to **Onboarding ready**. Set the split's matching join in its properties.
2. Launch the workflow with an empty JSON object. Complete one task and reopen the run. **Execution progress** shows the other branch active while the first waits at the join.
3. Complete the second task and refresh the run. Confirm it is **Completed**.

![Employee onboarding run with one active branch and one branch waiting at the join](images/onboarding-join.png)
