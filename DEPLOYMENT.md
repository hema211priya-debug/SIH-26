# Deployment preparation

Nyaya Chain currently runs locally. When the project is ready to go live, configure a custom domain and host the frontend on a service such as Vercel or Render, the backend on a Node host, and the contracts on a real blockchain network or hosted node. Set `frontend/.env`'s `VITE_API_BASE_URL` to the production API URL at that time. No live deployment or DNS setup is included yet.
