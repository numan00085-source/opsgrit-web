import ToolSchema from "@/components/ToolSchema";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema name="AI agent cost calculator" description="Free calculator: compare AI agent pricing by action, conversation, credit pack and outcome, and see the cost per finished task including human time." path="/tools/agent-cost-calculator" />
      {children}
    </>
  );
}
