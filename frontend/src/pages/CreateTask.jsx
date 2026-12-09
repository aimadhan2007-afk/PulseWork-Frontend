import { useNavigate } from "react-router-dom";
import api from "../services/api";
import PageHeader from "../components/PageHeader";
import TaskForm from "../components/TaskForm";

export default function CreateTask() {
  const navigate = useNavigate();

  const handleCreate = async (data, file) => {
    const res = await api.post("/tasks", data);
    const taskId = res.data.task._id;

    // Upload the attachment (if chosen) as a second request
    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      try {
        await api.post(`/tasks/${taskId}/attachment`, formData);
      } catch {
        // The task exists already, so go to it and explain what happened
        return navigate(`/tasks/${taskId}`, { state: { warning: "Task created, but the file could not be uploaded. Try again from Edit." } });
      }
    }
    navigate(`/tasks/${taskId}`);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Create task" />
      <TaskForm onSubmit={handleCreate} submitText="Create task" />
    </div>
  );
}
