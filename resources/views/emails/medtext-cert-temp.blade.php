<!doctype html>
<html>
  <body>
    <p>Hi {{ $participant->first_name }},</p>

    <p>
      Attached is your Certificate for:
      <strong>{{ $event->name }}</strong>.
    </p>

    <p>Thank you.</p>
  </body>
</html>