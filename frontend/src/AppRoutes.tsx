import { Navigate, Route, RouteProps, Routes } from 'react-router-dom';
import { EventsPage } from './pages/events/EventsPage.tsx';
import { EventDetailPage } from './pages/events/EventDetailPage.tsx';
import { ParticipantsPage } from './pages/participants/ParticipantsPage.tsx';
import { ParticipantDetailPage } from './pages/participants/ParticipantDetailPage.tsx';
import { TagsPage } from './pages/tags/TagsPage.tsx';

export type RouteConfig = RouteProps & {
  path: string;
};

export const routes: RouteConfig[] = [
  {
    path: '/',
    element: <Navigate to="/events" replace />,
    index: true,
  },
  {
    path: '/events',
    element: <EventsPage />,
  },
  {
    path: '/events/:id',
    element: <EventDetailPage />,
  },
  {
    path: '/participants',
    element: <ParticipantsPage />,
  },
  {
    path: '/participants/:id',
    element: <ParticipantDetailPage />,
  },
  {
    path: '/tags',
    element: <TagsPage />,
  },
];

const renderRouteMap = ({ element, ...restRoute }: RouteConfig) => {
  return <Route key={restRoute.path} {...restRoute} element={element} />;
};

export const AppRoutes = () => {
  return <Routes>{routes.map(renderRouteMap)}</Routes>;
};
