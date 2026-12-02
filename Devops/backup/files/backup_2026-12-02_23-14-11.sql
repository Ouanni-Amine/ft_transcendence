--
-- PostgreSQL database dump
--

\restrict YDlQhNzBO43ykMeyabXE3DO1Rb1WbmhpBQdxwVBg9QKfib0OdUrey3ySTOWNWby

-- Dumped from database version 16.16
-- Dumped by pg_dump version 16.16

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public."Submission" DROP CONSTRAINT IF EXISTS "Submission_formId_fkey";
ALTER TABLE IF EXISTS ONLY public."Question" DROP CONSTRAINT IF EXISTS "Question_formId_fkey";
ALTER TABLE IF EXISTS ONLY public."QuestionOption" DROP CONSTRAINT IF EXISTS "QuestionOption_questionId_fkey";
ALTER TABLE IF EXISTS ONLY public."OrganizationInvitation" DROP CONSTRAINT IF EXISTS "OrganizationInvitation_organizationId_fkey";
ALTER TABLE IF EXISTS ONLY public."OrgMember" DROP CONSTRAINT IF EXISTS "OrgMember_userId_fkey";
ALTER TABLE IF EXISTS ONLY public."OrgMember" DROP CONSTRAINT IF EXISTS "OrgMember_organizationId_fkey";
ALTER TABLE IF EXISTS ONLY public."Notification" DROP CONSTRAINT IF EXISTS "Notification_userId_fkey";
ALTER TABLE IF EXISTS ONLY public."Notification" DROP CONSTRAINT IF EXISTS "Notification_organizationId_fkey";
ALTER TABLE IF EXISTS ONLY public."NotificationPreference" DROP CONSTRAINT IF EXISTS "NotificationPreference_userId_fkey";
ALTER TABLE IF EXISTS ONLY public."Insights" DROP CONSTRAINT IF EXISTS "Insights_formId_fkey";
ALTER TABLE IF EXISTS ONLY public."Form" DROP CONSTRAINT IF EXISTS "Form_organizationId_fkey";
ALTER TABLE IF EXISTS ONLY public."Form" DROP CONSTRAINT IF EXISTS "Form_createdById_fkey";
ALTER TABLE IF EXISTS ONLY public."Answer" DROP CONSTRAINT IF EXISTS "Answer_submissionId_fkey";
ALTER TABLE IF EXISTS ONLY public."Answer" DROP CONSTRAINT IF EXISTS "Answer_questionId_fkey";
ALTER TABLE IF EXISTS ONLY public."Account" DROP CONSTRAINT IF EXISTS "Account_userId_fkey";
DROP INDEX IF EXISTS public."User_username_key";
DROP INDEX IF EXISTS public."User_email_key";
DROP INDEX IF EXISTS public."OrganizationInvitation_tokenHash_key";
DROP INDEX IF EXISTS public."OrgMember_userId_organizationId_key";
DROP INDEX IF EXISTS public."Insights_formId_key";
DROP INDEX IF EXISTS public."Answer_submissionId_questionId_key";
DROP INDEX IF EXISTS public."Account_provider_providerAccountId_key";
ALTER TABLE IF EXISTS ONLY public._prisma_migrations DROP CONSTRAINT IF EXISTS _prisma_migrations_pkey;
ALTER TABLE IF EXISTS ONLY public."User" DROP CONSTRAINT IF EXISTS "User_pkey";
ALTER TABLE IF EXISTS ONLY public."Submission" DROP CONSTRAINT IF EXISTS "Submission_pkey";
ALTER TABLE IF EXISTS ONLY public."Question" DROP CONSTRAINT IF EXISTS "Question_pkey";
ALTER TABLE IF EXISTS ONLY public."QuestionOption" DROP CONSTRAINT IF EXISTS "QuestionOption_pkey";
ALTER TABLE IF EXISTS ONLY public."Organization" DROP CONSTRAINT IF EXISTS "Organization_pkey";
ALTER TABLE IF EXISTS ONLY public."OrganizationInvitation" DROP CONSTRAINT IF EXISTS "OrganizationInvitation_pkey";
ALTER TABLE IF EXISTS ONLY public."OrgMember" DROP CONSTRAINT IF EXISTS "OrgMember_pkey";
ALTER TABLE IF EXISTS ONLY public."Notification" DROP CONSTRAINT IF EXISTS "Notification_pkey";
ALTER TABLE IF EXISTS ONLY public."NotificationPreference" DROP CONSTRAINT IF EXISTS "NotificationPreference_pkey";
ALTER TABLE IF EXISTS ONLY public."Insights" DROP CONSTRAINT IF EXISTS "Insights_pkey";
ALTER TABLE IF EXISTS ONLY public."Form" DROP CONSTRAINT IF EXISTS "Form_pkey";
ALTER TABLE IF EXISTS ONLY public."Answer" DROP CONSTRAINT IF EXISTS "Answer_pkey";
ALTER TABLE IF EXISTS ONLY public."Account" DROP CONSTRAINT IF EXISTS "Account_pkey";
DROP TABLE IF EXISTS public._prisma_migrations;
DROP TABLE IF EXISTS public."User";
DROP TABLE IF EXISTS public."Submission";
DROP TABLE IF EXISTS public."QuestionOption";
DROP TABLE IF EXISTS public."Question";
DROP TABLE IF EXISTS public."OrganizationInvitation";
DROP TABLE IF EXISTS public."Organization";
DROP TABLE IF EXISTS public."OrgMember";
DROP TABLE IF EXISTS public."NotificationPreference";
DROP TABLE IF EXISTS public."Notification";
DROP TABLE IF EXISTS public."Insights";
DROP TABLE IF EXISTS public."Form";
DROP TABLE IF EXISTS public."Answer";
DROP TABLE IF EXISTS public."Account";
DROP TYPE IF EXISTS public."QuestionType";
DROP TYPE IF EXISTS public."OrganizationRole";
DROP TYPE IF EXISTS public."NotificationType";
DROP TYPE IF EXISTS public."InvitationStatus";
DROP TYPE IF EXISTS public."FormStatus";
--
-- Name: FormStatus; Type: TYPE; Schema: public; Owner: tr-admin
--

CREATE TYPE public."FormStatus" AS ENUM (
    'DRAFT',
    'PUBLISHED',
    'CLOSED'
);


ALTER TYPE public."FormStatus" OWNER TO "tr-admin";

--
-- Name: InvitationStatus; Type: TYPE; Schema: public; Owner: tr-admin
--

CREATE TYPE public."InvitationStatus" AS ENUM (
    'PENDING',
    'ACCEPTED',
    'REJECTED',
    'REVOKED'
);


ALTER TYPE public."InvitationStatus" OWNER TO "tr-admin";

--
-- Name: NotificationType; Type: TYPE; Schema: public; Owner: tr-admin
--

CREATE TYPE public."NotificationType" AS ENUM (
    'RESPONSE_RECEIVED',
    'ORGANIZATION_INVITED',
    'INVITATION_ACCEPTED',
    'INVITATION_REJECTED'
);


ALTER TYPE public."NotificationType" OWNER TO "tr-admin";

--
-- Name: OrganizationRole; Type: TYPE; Schema: public; Owner: tr-admin
--

CREATE TYPE public."OrganizationRole" AS ENUM (
    'ADMIN',
    'EDITOR'
);


ALTER TYPE public."OrganizationRole" OWNER TO "tr-admin";

--
-- Name: QuestionType; Type: TYPE; Schema: public; Owner: tr-admin
--

CREATE TYPE public."QuestionType" AS ENUM (
    'TEXT',
    'TEXTAREA',
    'EMAIL',
    'NUMBER',
    'DATE',
    'SELECT',
    'RADIO',
    'CHECKBOX'
);


ALTER TYPE public."QuestionType" OWNER TO "tr-admin";

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: Account; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public."Account" (
    id text NOT NULL,
    "userId" text NOT NULL,
    provider text NOT NULL,
    "providerAccountId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Account" OWNER TO "tr-admin";

--
-- Name: Answer; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public."Answer" (
    id text NOT NULL,
    "submissionId" text NOT NULL,
    "questionId" text NOT NULL,
    value text,
    "valueNumber" double precision,
    "valueJson" jsonb,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Answer" OWNER TO "tr-admin";

--
-- Name: Form; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public."Form" (
    id text NOT NULL,
    "organizationId" text NOT NULL,
    "createdById" text,
    title text NOT NULL,
    status public."FormStatus" DEFAULT 'DRAFT'::public."FormStatus" NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    "publishedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Form" OWNER TO "tr-admin";

--
-- Name: Insights; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public."Insights" (
    id text NOT NULL,
    "formId" text NOT NULL,
    visits integer DEFAULT 0 NOT NULL,
    completed integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Insights" OWNER TO "tr-admin";

--
-- Name: Notification; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public."Notification" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "organizationId" text,
    type public."NotificationType" NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    href text,
    "entityType" text,
    "entityId" text,
    "readAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Notification" OWNER TO "tr-admin";

--
-- Name: NotificationPreference; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public."NotificationPreference" (
    id text NOT NULL,
    "userId" text NOT NULL,
    type public."NotificationType" NOT NULL,
    "inApp" boolean DEFAULT true NOT NULL,
    email boolean DEFAULT false NOT NULL
);


ALTER TABLE public."NotificationPreference" OWNER TO "tr-admin";

--
-- Name: OrgMember; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public."OrgMember" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "organizationId" text NOT NULL,
    role public."OrganizationRole" DEFAULT 'EDITOR'::public."OrganizationRole" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."OrgMember" OWNER TO "tr-admin";

--
-- Name: Organization; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public."Organization" (
    id text NOT NULL,
    name text NOT NULL,
    description text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Organization" OWNER TO "tr-admin";

--
-- Name: OrganizationInvitation; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public."OrganizationInvitation" (
    id text NOT NULL,
    "organizationId" text NOT NULL,
    email text NOT NULL,
    "tokenHash" text NOT NULL,
    role public."OrganizationRole" DEFAULT 'EDITOR'::public."OrganizationRole" NOT NULL,
    status public."InvitationStatus" DEFAULT 'PENDING'::public."InvitationStatus" NOT NULL,
    "invitedById" text,
    "acceptedAt" timestamp(3) without time zone,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."OrganizationInvitation" OWNER TO "tr-admin";

--
-- Name: Question; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public."Question" (
    id text NOT NULL,
    "formId" text NOT NULL,
    type public."QuestionType" NOT NULL,
    label text NOT NULL,
    placeholder text,
    "helpText" text,
    required boolean DEFAULT false NOT NULL,
    "position" integer NOT NULL,
    validation jsonb,
    "deletedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Question" OWNER TO "tr-admin";

--
-- Name: QuestionOption; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public."QuestionOption" (
    id text NOT NULL,
    "questionId" text NOT NULL,
    label text NOT NULL,
    "position" integer NOT NULL,
    "deletedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."QuestionOption" OWNER TO "tr-admin";

--
-- Name: Submission; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public."Submission" (
    id text NOT NULL,
    "formId" text NOT NULL,
    "submittedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Submission" OWNER TO "tr-admin";

--
-- Name: User; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public."User" (
    id text NOT NULL,
    email text NOT NULL,
    name text NOT NULL,
    username text,
    "passwordHash" text,
    "avatarUrl" text,
    "lastSeenAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."User" OWNER TO "tr-admin";

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: tr-admin
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO "tr-admin";

--
-- Data for Name: Account; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public."Account" (id, "userId", provider, "providerAccountId", "createdAt") FROM stdin;
\.


--
-- Data for Name: Answer; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public."Answer" (id, "submissionId", "questionId", value, "valueNumber", "valueJson", "createdAt") FROM stdin;
\.


--
-- Data for Name: Form; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public."Form" (id, "organizationId", "createdById", title, status, version, "publishedAt", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Insights; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public."Insights" (id, "formId", visits, completed, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Notification; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public."Notification" (id, "userId", "organizationId", type, title, message, href, "entityType", "entityId", "readAt", "createdAt") FROM stdin;
\.


--
-- Data for Name: NotificationPreference; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public."NotificationPreference" (id, "userId", type, "inApp", email) FROM stdin;
\.


--
-- Data for Name: OrgMember; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public."OrgMember" (id, "userId", "organizationId", role, "createdAt") FROM stdin;
\.


--
-- Data for Name: Organization; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public."Organization" (id, name, description, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: OrganizationInvitation; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public."OrganizationInvitation" (id, "organizationId", email, "tokenHash", role, status, "invitedById", "acceptedAt", "expiresAt", "createdAt") FROM stdin;
\.


--
-- Data for Name: Question; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public."Question" (id, "formId", type, label, placeholder, "helpText", required, "position", validation, "deletedAt", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: QuestionOption; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public."QuestionOption" (id, "questionId", label, "position", "deletedAt", "createdAt") FROM stdin;
\.


--
-- Data for Name: Submission; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public."Submission" (id, "formId", "submittedAt") FROM stdin;
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public."User" (id, email, name, username, "passwordHash", "avatarUrl", "lastSeenAt", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: tr-admin
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
24b75129-7864-4b90-9a43-a4d45c132043	95cc1ca3623b4ab37f47a4911dedb85c41361701154f339de48061bceccf6ad6	2026-12-01 22:30:21.106571+00	20261121152508_ok	\N	\N	2026-12-01 22:30:20.964899+00	1
\.


--
-- Name: Account Account_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Account"
    ADD CONSTRAINT "Account_pkey" PRIMARY KEY (id);


--
-- Name: Answer Answer_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Answer"
    ADD CONSTRAINT "Answer_pkey" PRIMARY KEY (id);


--
-- Name: Form Form_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Form"
    ADD CONSTRAINT "Form_pkey" PRIMARY KEY (id);


--
-- Name: Insights Insights_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Insights"
    ADD CONSTRAINT "Insights_pkey" PRIMARY KEY (id);


--
-- Name: NotificationPreference NotificationPreference_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."NotificationPreference"
    ADD CONSTRAINT "NotificationPreference_pkey" PRIMARY KEY (id);


--
-- Name: Notification Notification_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_pkey" PRIMARY KEY (id);


--
-- Name: OrgMember OrgMember_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."OrgMember"
    ADD CONSTRAINT "OrgMember_pkey" PRIMARY KEY (id);


--
-- Name: OrganizationInvitation OrganizationInvitation_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."OrganizationInvitation"
    ADD CONSTRAINT "OrganizationInvitation_pkey" PRIMARY KEY (id);


--
-- Name: Organization Organization_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Organization"
    ADD CONSTRAINT "Organization_pkey" PRIMARY KEY (id);


--
-- Name: QuestionOption QuestionOption_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."QuestionOption"
    ADD CONSTRAINT "QuestionOption_pkey" PRIMARY KEY (id);


--
-- Name: Question Question_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Question"
    ADD CONSTRAINT "Question_pkey" PRIMARY KEY (id);


--
-- Name: Submission Submission_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Submission"
    ADD CONSTRAINT "Submission_pkey" PRIMARY KEY (id);


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: Account_provider_providerAccountId_key; Type: INDEX; Schema: public; Owner: tr-admin
--

CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON public."Account" USING btree (provider, "providerAccountId");


--
-- Name: Answer_submissionId_questionId_key; Type: INDEX; Schema: public; Owner: tr-admin
--

CREATE UNIQUE INDEX "Answer_submissionId_questionId_key" ON public."Answer" USING btree ("submissionId", "questionId");


--
-- Name: Insights_formId_key; Type: INDEX; Schema: public; Owner: tr-admin
--

CREATE UNIQUE INDEX "Insights_formId_key" ON public."Insights" USING btree ("formId");


--
-- Name: OrgMember_userId_organizationId_key; Type: INDEX; Schema: public; Owner: tr-admin
--

CREATE UNIQUE INDEX "OrgMember_userId_organizationId_key" ON public."OrgMember" USING btree ("userId", "organizationId");


--
-- Name: OrganizationInvitation_tokenHash_key; Type: INDEX; Schema: public; Owner: tr-admin
--

CREATE UNIQUE INDEX "OrganizationInvitation_tokenHash_key" ON public."OrganizationInvitation" USING btree ("tokenHash");


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: tr-admin
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: User_username_key; Type: INDEX; Schema: public; Owner: tr-admin
--

CREATE UNIQUE INDEX "User_username_key" ON public."User" USING btree (username);


--
-- Name: Account Account_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Account"
    ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Answer Answer_questionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Answer"
    ADD CONSTRAINT "Answer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES public."Question"(id) ON UPDATE CASCADE;


--
-- Name: Answer Answer_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Answer"
    ADD CONSTRAINT "Answer_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."Submission"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Form Form_createdById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Form"
    ADD CONSTRAINT "Form_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Form Form_organizationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Form"
    ADD CONSTRAINT "Form_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES public."Organization"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Insights Insights_formId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Insights"
    ADD CONSTRAINT "Insights_formId_fkey" FOREIGN KEY ("formId") REFERENCES public."Form"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: NotificationPreference NotificationPreference_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."NotificationPreference"
    ADD CONSTRAINT "NotificationPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Notification Notification_organizationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES public."Organization"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Notification Notification_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: OrgMember OrgMember_organizationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."OrgMember"
    ADD CONSTRAINT "OrgMember_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES public."Organization"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: OrgMember OrgMember_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."OrgMember"
    ADD CONSTRAINT "OrgMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: OrganizationInvitation OrganizationInvitation_organizationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."OrganizationInvitation"
    ADD CONSTRAINT "OrganizationInvitation_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES public."Organization"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: QuestionOption QuestionOption_questionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."QuestionOption"
    ADD CONSTRAINT "QuestionOption_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES public."Question"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Question Question_formId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Question"
    ADD CONSTRAINT "Question_formId_fkey" FOREIGN KEY ("formId") REFERENCES public."Form"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Submission Submission_formId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: tr-admin
--

ALTER TABLE ONLY public."Submission"
    ADD CONSTRAINT "Submission_formId_fkey" FOREIGN KEY ("formId") REFERENCES public."Form"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict YDlQhNzBO43ykMeyabXE3DO1Rb1WbmhpBQdxwVBg9QKfib0OdUrey3ySTOWNWby

