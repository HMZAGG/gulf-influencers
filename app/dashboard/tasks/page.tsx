const tasks = [
  {
    id: 1,
    title: "Instagram Comment",
    reward: "$2",
    status: "Pending",
  },
  {
    id: 2,
    title: "Google Review",
    reward: "$5",
    status: "Completed",
  },
  {
    id: 3,
    title: "TikTok Engagement",
    reward: "$3",
    status: "Pending",
  },
];

export default function TasksPage() {
  return (
    <main className="min-h-screen bg-black text-white p-10">
      <h1 className="text-4xl font-bold mb-8">
        Tasks Management
      </h1>

      <div className="space-y-4">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="bg-zinc-900 p-6 rounded-2xl flex items-center justify-between"
          >
            <div>
              <h2 className="text-xl font-bold">
                {task.title}
              </h2>

              <p className="text-zinc-400 mt-2">
                Reward: {task.reward}
              </p>
            </div>

            <div>
              <span className="bg-blue-600 px-4 py-2 rounded-xl">
                {task.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}