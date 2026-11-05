create policy "Users can view projects in their organisations"
    on public.project for select
    to authenticated
    using (
        exists (
            select 1
            from public.organisation_user ou
            where ou.organisation_id = project.organisation_id
              and ou.user_id = (select auth.uid())
        )
    );

drop policy if exists "Enable insert for authenticated users only" on public.project;

create policy "Users can create projects in their organisations"
    on public.project for insert
    to authenticated
    with check (
        exists (
            select 1
            from public.organisation_user ou
            where ou.organisation_id = project.organisation_id
              and ou.user_id = (select auth.uid())
        )
    );

create policy "Users can update projects in their organisations"
    on public.project for update
    to authenticated
    using (
        exists (
            select 1
            from public.organisation_user ou
            where ou.organisation_id = project.organisation_id
              and ou.user_id = (select auth.uid())
        )
    )
    with check (
        exists (
            select 1
            from public.organisation_user ou
            where ou.organisation_id = project.organisation_id
              and ou.user_id = (select auth.uid())
        )
    );

create policy "Users can delete projects in their organisations"
    on public.project for delete
    to authenticated
    using (
        exists (
            select 1
            from public.organisation_user ou
            where ou.organisation_id = project.organisation_id
              and ou.user_id = (select auth.uid())
        )
    );

create policy "Users can view tasks in their organisations"
    on public.task for select
    to authenticated
    using (
        exists (
            select 1
            from public.project p
            join public.organisation_user ou
              on ou.organisation_id = p.organisation_id
            where p.id = task.project_id
              and ou.user_id = (select auth.uid())
        )
    );

create policy "Users can create tasks in their organisations"
    on public.task for insert
    to authenticated
    with check (
        (task.user_id is null or task.user_id = (select auth.uid()))
        and exists (
            select 1
            from public.project p
            join public.organisation_user ou
              on ou.organisation_id = p.organisation_id
            where p.id = task.project_id
              and ou.user_id = (select auth.uid())
        )
    );

create policy "Users can update tasks in their organisations"
    on public.task for update
    to authenticated
    using (
        exists (
            select 1
            from public.project p
            join public.organisation_user ou
              on ou.organisation_id = p.organisation_id
            where p.id = task.project_id
              and ou.user_id = (select auth.uid())
        )
    )
    with check (
        (task.user_id is null or task.user_id = (select auth.uid()))
        and exists (
            select 1
            from public.project p
            join public.organisation_user ou
              on ou.organisation_id = p.organisation_id
            where p.id = task.project_id
              and ou.user_id = (select auth.uid())
        )
    );

create policy "Users can delete tasks in their organisations"
    on public.task for delete
    to authenticated
    using (
        exists (
            select 1
            from public.project p
            join public.organisation_user ou
              on ou.organisation_id = p.organisation_id
            where p.id = task.project_id
              and ou.user_id = (select auth.uid())
        )
    );


create index if not exists idx_organisation_user_user_org
    on public.organisation_user (user_id, organisation_id);
create index if not exists idx_project_organisation_id
    on public.project (organisation_id);
create index if not exists idx_task_project_id
    on public.task (project_id);
