export default function Dashboard() {
  return (
    <main className="min-h-screen bg-black text-white p-10">
      <h1 className="text-4xl font-bold mb-8">
        Gulf Influencers Dashboard
      </h1>

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-zinc-900 p-6 rounded-2xl">
          <h2 className="text-xl font-bold">Employees</h2>
          <p className="text-3xl mt-4">12</p>
        </div>

        <div className="bg-zinc-900 p-6 rounded-2xl">
          <h2 className="text-xl font-bold">Tasks</h2>
          <p className="text-3xl mt-4">48</p>
        </div>

        <div className="bg-zinc-900 p-6 rounded-2xl">
          <h2 className="text-xl font-bold">Rewards</h2>
          <p className="text-3xl mt-4">$1,240</p>
        </div>
      </div>
    </main>
  );
}