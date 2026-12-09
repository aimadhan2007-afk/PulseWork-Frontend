import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import PageHeader from "../components/PageHeader";
import TaskForm from "../components/TaskForm";
import Loader from "../components/Loader";
import Alert from "../components/Alert";

export default function EditTask() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/tasks/${id}`)
      .then((res) => setTask(res.data.task))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const handleUpdate = async (data, file) => {
    await api.put(`/tasks/${id}`, data);

    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      try {
        await api.post(`/tasks/${id}/attachment`, formData);
      } catch {
        return navigate(`/tasks/${id}`, { state: { warning: "Task saved, but the file could not be uploaded." } });
      }
    }
    navigate(`/tasks/${id}`);
  };

  if (error) return <Alert message={error} />;
  if (!task) return <Loader />;

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Edit task" />
      <TaskForm task={task} onSubmit={handleUpdate} submitText="Save changes" />
    </div>
  );
}
