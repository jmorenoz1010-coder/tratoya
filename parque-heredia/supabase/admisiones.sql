-- Base de datos de admisiones. Los datos viven en un esquema que la API no publica; desde afuera solo existen dos funciones:
--   consulta_admision: documento + apellido -> un resultado. carga_listado: reemplaza el listado, con la clave de carga.
create schema if not exists admisiones;
revoke all on schema admisiones from public, anon, authenticated;

-- una fila por solicitud: el mismo estudiante puede estar inscrito dos veces o en dos cursos
create table admisiones.solicitudes (
  id bigint generated always as identity primary key,
  documento text not null check (documento ~ '^[A-Z0-9]{5,20}$'),
  nombre text not null check (length(nombre) between 3 and 160),      -- como se muestra
  apellidos text not null check (length(apellidos) between 2 and 160), -- con lo que se valida
  nacimiento date,
  nivel smallint not null check (nivel between 0 and 13),              -- 0 prejardín, 1 jardín, 2 transición, 3 primero ... 13 once
  estado text not null check (estado in ('admitido', 'no_admitido', 'revision'))
);
create index on admisiones.solicitudes (documento);
create table admisiones.ajustes (id boolean primary key default true check (id), clave_sha256 text not null, cargado timestamptz);
create table admisiones.fallos (llave text not null, cuando timestamptz not null default now());
create index on admisiones.fallos (llave, cuando);
alter table admisiones.solicitudes enable row level security;
alter table admisiones.ajustes enable row level security;
alter table admisiones.fallos enable row level security;

-- "Peñalosa", "PENALOSA" y " peñalosa " son lo mismo
create function admisiones.limpia(t text) returns text language sql immutable set search_path = '' as
$$ select btrim(regexp_replace(translate(upper(coalesce(t, '')), 'ÁÀÄÂÃÉÈËÊÍÌÏÎÓÒÖÔÕÚÙÜÛÑÇ', 'AAAAAEEEEIIIIOOOOOUUUUNC'), '[^A-Z]+', ' ', 'g')) $$;

-- vale el primer apellido o los dos; "De la Hoz" y "Delahoz" también, pero "De" o "De la" solos no
create function admisiones.coincide(apellidos text, escrito text) returns boolean language plpgsql immutable set search_path = '' as $$
declare v text := replace(admisiones.limpia(escrito), ' ', ''); junto text := ''; p text;
begin
  if length(v) < 2 then return false; end if;
  foreach p in array string_to_array(admisiones.limpia(apellidos), ' ') loop
    junto := junto || p;
    if junto = v and p not in ('DE', 'DEL', 'LA', 'LAS', 'LOS', 'SAN', 'SANTA', 'VAN', 'VON', 'DA', 'DI', 'Y') then return true; end if;
  end loop;
  return false;
end $$;

-- freno a quien prueba al azar: solo cuentan los intentos fallidos, para no frenar a un barrio que comparte conexión
create function admisiones.frenado(llave_ text, maximo int) returns boolean language sql stable set search_path = '' as
$$ select count(*) >= maximo from admisiones.fallos where llave = llave_ and cuando > now() - interval '15 minutes' $$;
create function admisiones.conexion() returns text language sql stable set search_path = '' as
$$ select encode(sha256(convert_to(coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'cf-connecting-ip', 'local'), 'UTF8')), 'hex') $$;

create function public.consulta_admision(documento text, apellido text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  d text := regexp_replace(upper(coalesce(documento, '')), '[^A-Z0-9]', '', 'g');
  ip text := 'ip:' || admisiones.conexion(); f admisiones.solicitudes; niveles smallint[]; total int; negadas int; r jsonb;
begin
  if length(d) not between 5 and 20 or length(coalesce(apellido, '')) not between 2 and 60 then return '{"error":"datos"}'; end if;
  if not exists (select 1 from admisiones.solicitudes) then return '{"error":"sin_listado"}'; end if;
  if admisiones.frenado(ip, 30) or admisiones.frenado('doc:' || d, 10) then return '{"error":"espera"}'; end if;
  select s.* into f from admisiones.solicitudes s where s.documento = d and admisiones.coincide(s.apellidos, apellido) order by s.id limit 1;
  -- la misma respuesta si falla el documento o el apellido: no se confirma que un documento exista
  if f.id is null then
    delete from admisiones.fallos where cuando < now() - interval '1 hour';
    insert into admisiones.fallos (llave) values (ip), ('doc:' || d);
    return '{"error":"no_encontrado"}';
  end if;
  select coalesce(array_agg(distinct s.nivel) filter (where s.estado = 'admitido'), '{}'), count(*), count(*) filter (where s.estado = 'no_admitido')
    into niveles, total, negadas from admisiones.solicitudes s where s.documento = d and admisiones.coincide(s.apellidos, apellido);
  r := jsonb_build_object('nombre', f.nombre, 'siete', f.nacimiento <= date '2020-01-12'); -- 7 años el 12 de enero de 2027
  if cardinality(niveles) = 1 then return r || jsonb_build_object('estado', 'admitido', 'nivel', niveles[1]); end if;
  if cardinality(niveles) = 0 and total = negadas then return r || jsonb_build_object('estado', 'no_admitido', 'nivel', f.nivel); end if;
  return r || '{"estado":"revision"}';
end $$;

-- sin filas: solo informa qué hay cargado. Con filas: reemplaza todo el listado o, si algo falla, no toca nada
create function public.carga_listado(clave text, filas jsonb default null) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare ip text := 'carga:' || admisiones.conexion();
begin
  if admisiones.frenado(ip, 8) then return '{"error":"espera"}'; end if;
  if not exists (select 1 from admisiones.ajustes a where a.clave_sha256 = encode(sha256(convert_to(coalesce(clave, ''), 'UTF8')), 'hex')) then
    insert into admisiones.fallos (llave) values (ip);
    return '{"error":"clave"}';
  end if;
  if filas is not null then
    if jsonb_typeof(filas) <> 'array' or jsonb_array_length(filas) not between 1 and 20000 then return '{"error":"filas"}'; end if;
    delete from admisiones.solicitudes where true;
    insert into admisiones.solicitudes (documento, nombre, apellidos, nacimiento, nivel, estado)
      select x.documento, x.nombre, x.apellidos, x.nacimiento, x.nivel, x.estado
      from jsonb_to_recordset(filas) as x(documento text, nombre text, apellidos text, nacimiento date, nivel smallint, estado text);
    update admisiones.ajustes set cargado = now() where true;
  end if;
  return (select jsonb_build_object('total', count(*), 'estudiantes', count(distinct s.documento),
    'admitidos', count(*) filter (where s.estado = 'admitido'), 'no_admitidos', count(*) filter (where s.estado = 'no_admitido'),
    'revision', count(*) filter (where s.estado = 'revision'), 'cargado', (select a.cargado from admisiones.ajustes a)) from admisiones.solicitudes s);
end $$;

revoke all on all functions in schema admisiones from public, anon, authenticated;
revoke all on function public.consulta_admision(text, text), public.carga_listado(text, jsonb) from public;
grant execute on function public.consulta_admision(text, text), public.carga_listado(text, jsonb) to anon;
