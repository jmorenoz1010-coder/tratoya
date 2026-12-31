-- estar en el listado es estar admitido; el grado puede faltar
alter table admisiones.solicitudes alter column nivel drop not null;

-- "TI 1.043.567.890" y 1043567890 son el mismo documento
create function admisiones.documento(t text) returns text language sql immutable set search_path = '' as
$$ select regexp_replace(regexp_replace(upper(coalesce(t, '')), '[^A-Z0-9]', '', 'g'), '^(TI|RC|CC|NUIP|PPT|PEP|CE|NES|DOC|NO|N)(?=[0-9]{5})', '') $$;

-- vale cualquier apellido, los dos, o el nombre completo; así no importa en qué orden vengan en el Excel. "De" o "De la" solos no
create or replace function admisiones.coincide(apellidos text, escrito text) returns boolean language plpgsql immutable set search_path = '' as $$
declare v text := replace(admisiones.limpia(escrito), ' ', ''); p text[] := string_to_array(admisiones.limpia(apellidos), ' '); junto text; i int; j int;
begin
  if length(v) < 2 then return false; end if;
  for i in 1 .. coalesce(cardinality(p), 0) loop
    junto := '';
    for j in i .. cardinality(p) loop
      junto := junto || p[j];
      if junto = v and p[j] not in ('DE', 'DEL', 'LA', 'LAS', 'LOS', 'SAN', 'SANTA', 'VAN', 'VON', 'DA', 'DI', 'Y') then return true; end if;
    end loop;
  end loop;
  return false;
end $$;

create or replace function public.consulta_admision(documento text, apellido text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  d text := admisiones.documento(documento);
  ip text := 'ip:' || admisiones.conexion(); f admisiones.solicitudes; niveles smallint[]; admitidas int; r jsonb;
begin
  if length(d) not between 5 and 20 or length(coalesce(apellido, '')) not between 2 and 100 then return '{"error":"datos"}'; end if;
  if not exists (select 1 from admisiones.solicitudes) then return '{"error":"sin_listado"}'; end if;
  if admisiones.frenado(ip, 30) or admisiones.frenado('doc:' || d, 10) then return '{"error":"espera"}'; end if;
  select s.* into f from admisiones.solicitudes s
    where s.documento = d and (admisiones.coincide(s.apellidos, apellido) or replace(admisiones.limpia(s.nombre), ' ', '') = replace(admisiones.limpia(apellido), ' ', ''))
    order by s.estado = 'admitido' desc, s.nivel is null, s.id limit 1;
  -- la misma respuesta si falla el documento o el apellido: no se confirma que un documento exista
  if f.id is null then
    delete from admisiones.fallos where cuando < now() - interval '1 hour';
    insert into admisiones.fallos (llave) values (ip), ('doc:' || d);
    return '{"error":"no_encontrado"}';
  end if;
  r := jsonb_build_object('nombre', f.nombre, 'siete', f.nacimiento <= date '2020-01-12'); -- 7 años el 12 de enero de 2027
  select array_agg(distinct s.nivel) filter (where s.nivel is not null), count(*) into niveles, admitidas
    from admisiones.solicitudes s where s.documento = d and s.apellidos = f.apellidos and s.estado = 'admitido';
  if admitidas > 0 then
    return r || jsonb_build_object('estado', 'admitido', 'nivel', case when cardinality(niveles) = 1 then niveles[1] end, 'varios', coalesce(cardinality(niveles), 0) > 1);
  end if;
  if f.estado = 'no_admitido' then return r || jsonb_build_object('estado', 'no_admitido', 'nivel', f.nivel); end if;
  return r || '{"estado":"revision"}';
end $$;
revoke all on all functions in schema admisiones from public, anon, authenticated;
